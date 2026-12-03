import type { AgentEvent } from "@/types";

/** Read replayable SSE. Advance the cursor only after a complete event. */
export async function readAgentStream(
  response: Response,
  onEvent: (event: AgentEvent) => void,
  cursor: { value: number },
  signal: AbortSignal,
  idleTimeout = 35000,
): Promise<boolean> {
  if (!response.ok || !response.body)
    throw new Error(`Chat stream failed: ${response.status}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "",
    eventId = 0,
    terminal = false;
  function line(value: string) {
    if (!value) {
      eventId = 0;
      return;
    }
    if (value.startsWith("id: ")) eventId = Number(value.slice(4));
    if (!value.startsWith("data: ")) return;
    let event: AgentEvent;
    try {
      event = JSON.parse(value.slice(6));
    } catch {
      return;
    }
    if (eventId && eventId <= cursor.value) return;
    if (signal.aborted) return;
    onEvent(event);
    if (Number.isSafeInteger(eventId) && eventId > 0) cursor.value = eventId;
    terminal ||= event.type === "done" || event.type === "error";
  }
  const abort = () => {
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener("abort", abort, { once: true });
  try {
    while (!signal.aborted && !terminal) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const { done, value } = await Promise.race([
        reader.read(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Chat stream idle timeout")),
            idleTimeout,
          );
        }),
      ]).finally(() => clearTimeout(timer));
      buffer += done
        ? decoder.decode()
        : decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      lines.forEach((value) => line(value.replace(/\r$/, "")));
      if (done) {
        if (buffer) line(buffer);
        break;
      }
    }
    return terminal;
  } finally {
    signal.removeEventListener("abort", abort);
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function agentSessionKey(userId: number, agentType: string): string {
  return `bdc:agent-session:${userId}:${agentType}`;
}

export function storedAgentSession(
  userId: number,
  agentType: string,
): string | null {
  try {
    const value = localStorage.getItem(agentSessionKey(userId, agentType));
    return value && /^[a-f0-9-]{36}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function rememberAgentSession(
  userId: number,
  agentType: string,
  sessionId: string | null,
) {
  try {
    const key = agentSessionKey(userId, agentType);
    if (sessionId) localStorage.setItem(key, sessionId);
    else localStorage.removeItem(key);
  } catch {
    /* Chat remains available when browser storage is blocked. */
  }
}

export function reconnectDelay(
  signal: AbortSignal,
  milliseconds: number,
): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, milliseconds);
    signal.addEventListener("abort", finish, { once: true });
  });
}
