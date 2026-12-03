/**
 * agentService.ts
 * Frontend client for the Agent Chat system (Phase 4).
 *
 * Uses raw fetch() (not axios) because we need access to the
 * ReadableStream for SSE parsing.
 */
import type { AgentChatRequest, AgentSession } from "@/types";


/**
 * Send a chat message and get an SSE stream response.
 *
 * Returns the raw Response - the caller (useAgentChat hook)
 * reads the stream via response.body.getReader().
 */
export async function sendAgentMessage(
  req: Omit<AgentChatRequest, "user_id">,
): Promise<Response> {
  const response = await fetch("/api/ai/agents/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => "Request failed");
    throw new Error(err);
  }

  return response;
}

/**
 * List recent chat sessions for the current user.
 * Goes through Go lms-service proxy (not SSE, normal REST).
 */
export async function listAgentSessions(
  userId: number,
  agentType?: "teacher" | "mentor",
): Promise<AgentSession[]> {
  const params = new URLSearchParams();
  if (agentType) params.append("agent_type", agentType);

  const res = await fetch(`/api/ai/agents/sessions?${params.toString()}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.sessions || [];
}

export async function createNewAgentSession(
  req: { agent_type: "teacher" | "mentor", course_id?: number }
): Promise<any> {
    const res = await fetch("/api/ai/agents/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error("Failed to create session");
    return res.json();
}

export async function getSessionMessages(
    sessionId: string
): Promise<any[]> {
    const res = await fetch(`/api/ai/agents/sessions/${sessionId}/messages`);
    if (!res.ok) throw new Error("Failed to fetch messages");
    const data = await res.json();
    return data.messages || [];
}

export interface AgentExecution {
  request_id: string;
  session_id: string;
  status: "running" | "completed" | "failed" | "cancelled" | "interrupted";
}

export async function getActiveExecution(sessionId: string): Promise<AgentExecution | null> {
  const response = await fetch(`/api/ai/agents/sessions/${encodeURIComponent(sessionId)}/turn`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Cannot load chat execution: ${response.status}`);
  return (await response.json()).turn;
}

export async function resumeExecution(sessionId: string, requestId: string, after: number, signal: AbortSignal): Promise<Response> {
  const query = new URLSearchParams({ stream: "1", request_id: requestId, after: String(after) });
  return fetch(`/api/ai/agents/sessions/${encodeURIComponent(sessionId)}/turn?${query}`, { cache: "no-store", signal });
}

export async function cancelExecution(sessionId: string, requestId: string): Promise<void> {
  const response = await fetch(`/api/ai/agents/sessions/${encodeURIComponent(sessionId)}/turn`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request_id: requestId }),
  });
  if (!response.ok) throw new Error("Cannot stop chat execution");
}

export async function deleteAgentSession(
    sessionId: string
): Promise<void> {
    const res = await fetch(`/api/ai/agents/sessions/${sessionId}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete session");
}

export async function renameAgentSession(
    sessionId: string,
    title: string
): Promise<void> {
    const res = await fetch(`/api/ai/agents/sessions/${sessionId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("Failed to rename session");
}

export async function listNotebookEntries(courseId?: number): Promise<import("@/types/ai/notebook").NotebookEntry[]> {
    const params = new URLSearchParams();
    if (courseId) params.append("course_id", String(courseId));
    const res = await fetch(`/api/ai/agents/notebook?${params.toString()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch notebook entries");
    const data = await res.json();
    return data.notes || [];
}

export async function deleteNotebookEntry(id: string): Promise<void> {
    const res = await fetch(`/api/ai/agents/notebook?id=${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete notebook entry");
}

export async function saveNotebookEntry(entry: {
  title: string;
  content: string;
  courseId?: number;
  nodeId?: number;
  annotation?: import("@/types/ai/notebook").NotebookAnnotation | null;
}): Promise<import("@/types/ai/notebook").NotebookEntry> {
  const res = await fetch("/api/ai/agents/notebook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: entry.title,
      content: entry.content,
      course_id: entry.courseId,
      node_id: entry.nodeId,
      annotation: entry.annotation,
    }),
  });
  if (!res.ok) throw new Error("Failed to save notebook entry");
  return res.json();
}

export async function updateNotebookEntry(
  id: string,
  entry: { title: string; content: string; annotation?: import("@/types/ai/notebook").NotebookAnnotation | null }
): Promise<import("@/types/ai/notebook").NotebookEntry> {
  const res = await fetch(`/api/ai/agents/notebook?id=${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: entry.title,
      content: entry.content,
      annotation: entry.annotation,
    }),
  });
  if (!res.ok) throw new Error("Failed to update notebook entry");
  return res.json();
}

/** Notify every mounted Notebook panel that entries changed. */
export function notifyNotebookChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("bdc:notebook-changed"));
  }
}

export async function sendFeedback(payload: {
  messageId: string | number;
  sessionId: string;
  rating: "like" | "dislike" | null;
}): Promise<void> {
  const res = await fetch("/api/ai/agents/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message_id: Number(payload.messageId),
      session_id: payload.sessionId,
      rating: payload.rating,
    }),
  });
  if (!res.ok) throw new Error("Failed to send feedback");
}

export const agentService = {
  sendMessage: sendAgentMessage,
  listSessions: listAgentSessions,
  createNewSession: createNewAgentSession,
  getSessionMessages: getSessionMessages,
  getActiveExecution,
  resumeExecution,
  cancelExecution,
  deleteSession: deleteAgentSession,
  renameSession: renameAgentSession,
  listNotebook: listNotebookEntries,
  deleteNotebookEntry: deleteNotebookEntry,
  saveNotebookEntry,
  updateNotebookEntry,
};
