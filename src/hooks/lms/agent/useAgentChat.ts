"use client";

/**
 * useAgentChat - SSE stream parser and chat state manager.
 *
 * Connects to the agent SSE endpoint, parses events in real-time,
 * and maintains the message list with streaming text, tool activities,
 * clarifications, and dynamic UI widgets.
 */
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { usePathname } from "@/lib/tenant/navigation";
import { agentService } from "@/services/ai/agentService";
import { readAgentStream, reconnectDelay, storedAgentSession, rememberAgentSession } from "@/lib/agent-stream";
import type {
  AgentMessage,
  AgentEvent,
  ToolActivity,
  AgentHistoryMessage,
  UIComponentData,
  ChatMode,
} from "@/types";

let _msgIdCounter = 0;
function nextId(): string {
  return `msg-${Date.now()}-${++_msgIdCounter}`;
}

function normalizeUIComponents(value: unknown, legacy?: unknown): UIComponentData[] {
  const isComponent = (item: unknown): item is UIComponentData =>
    !!item && typeof item === "object" && typeof (item as UIComponentData).component === "string";
  if (Array.isArray(value)) return value.filter(isComponent);
  if (isComponent(value)) return [value];
  return isComponent(legacy) ? [legacy] : [];
}

// Context travels with every streamed turn. Keep it bounded so a long lesson
// cannot turn a simple follow-up into a slow, oversized request.
function compactPageContext(context?: Record<string, any> | null): Record<string, any> | undefined {
  if (!context) return undefined;
  const body = String(context.contentBody ?? context.content_body ?? "");
  const extra = context.extra && typeof context.extra === "object"
    ? Object.fromEntries(
        Object.entries(context.extra)
          .filter(([, value]) => ["string", "number", "boolean"].includes(typeof value))
          .map(([key, value]) => [key, typeof value === "string" ? value.slice(0, 300) : value]),
      )
    : undefined;

  return {
    pageType: context.pageType,
    route: context.route,
    courseId: context.courseId,
    courseName: context.courseName,
    sectionId: context.sectionId,
    sectionName: context.sectionName,
    contentId: context.contentId,
    contentTitle: context.contentTitle,
    contentType: context.contentType,
    ...(body ? { contentBody: body.slice(0, 12_000) } : {}),
    ...(extra && Object.keys(extra).length ? { extra } : {}),
  };
}

/**
 * Deterministic last-resort context derived from the URL itself.
 *
 * Covers the window where a page has not declared its context yet
 * (course data still loading) or simply forgot to call setPageContext:
 * `/lms/student/courses/23/learn?contentId=2270` already tells us
 * course_id=23 + content_id=2270 without asking the backend to guess.
 * Real pageContext always wins when present; this only fills the gaps.
 */
function deriveContextFromPath(pathname: string | null): Record<string, any> | undefined {
  if (!pathname || typeof window === "undefined") return undefined;
  const match = pathname.match(/^\/lms\/(student|teacher)\/courses\/(\d+)(?:\/([a-z-]+))?/);
  if (!match) return undefined;
  const [, area, courseId, sub] = match;

  // Read deep-link params straight from the address bar. Avoids
  // useSearchParams() so lazy chat UIs stay free of Suspense constraints.
  let contentId: number | undefined;
  try {
    const param = new URLSearchParams(window.location.search).get("contentId");
    contentId = param && /^\d+$/.test(param) ? Number(param) : undefined;
  } catch {
    contentId = undefined;
  }

  return {
    pageType: sub === "learn" ? "lesson" : "course_detail",
    route: pathname,
    courseId: Number(courseId),
    ...(contentId ? { contentId } : {}),
    source: `url_fallback:${area}`,
  };
}

interface UseAgentChatOptions {
  agentType: "teacher" | "mentor";
  courseId?: number;
  initialSessionId?: string;
  initialMessages?: AgentMessage[];
  userId?: number;
  /** Structured in-page context fed by the ChatSidebar. */
  pageContext?: Record<string, any> | null;
  /**
   * Out-of-band context invisibly stitched into the agent's system
   * prompt - used by the Quick Action Panel "Ask AI" button so the
   * model knows exactly which micro-lesson the student is reading.
   */
  systemContext?: Record<string, any> | null;
  onSessionUpdated?: (update: {
    sessionId: string;
    title?: string;
    reason: "title" | "new" | "reused" | "activity";
  }) => void;
}

export function useAgentChat({ agentType, courseId, initialSessionId, initialMessages, userId, pageContext, systemContext, onSessionUpdated }: UseAgentChatOptions) {
  const pathname = usePathname();
  const [messages, setMessages] = useState<AgentMessage[]>(initialMessages || []);
  // Do not initialise from the URL directly.  The effect below owns the first
  // load and records the URL it consumed; otherwise clicking B while the URL
  // still says A briefly makes the hook switch straight back to A.
  const [sessionId, setSessionId] = useState<string | null>(initialSessionId || null);
  const [chatMode, setChatMode] = useState<ChatMode>("standard");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const processEventRef = useRef<any>(null);
  const consumedUrlSessionRef = useRef<string | undefined>(undefined);
  const streamEpochRef = useRef(0);
  const historyEpochRef = useRef(0);
  const restoredScopeRef = useRef("");
  const activeTurnRef = useRef<{ sessionId: string; requestId: string } | null>(null);
  const resumeRef = useRef<(sid: string, requestId: string, history: AgentMessage[]) => void>(() => {});
  const historyRef = useRef<(sid: string) => Promise<void>>(async () => {});

  const disconnectStream = useCallback(() => {
    streamEpochRef.current++;
    abortRef.current?.abort();
    abortRef.current = null;
    activeTurnRef.current = null;
    setIsStreaming(false);
    setIsThinking(false);
    setMessages(previous => previous.map(message => message.isStreaming || message.reconnecting
      ? { ...message, isStreaming: false, reconnecting: false } : message));
  }, []);

  const connectTurn = useCallback(async (sid: string, requestId: string, assistantId: string,
    first?: (signal: AbortSignal) => Promise<Response>) => {
    const epoch = ++streamEpochRef.current;
    const controller = new AbortController();
    abortRef.current = controller;
    activeTurnRef.current = { sessionId: sid, requestId };
    setIsStreaming(true); setIsThinking(true);
    const cursor = { value: 0 };
    let initial = first, misses = 0, retries = 0;
    try {
      while (!controller.signal.aborted) {
        try {
          const response = initial
            ? await initial(controller.signal)
            : await agentService.resumeExecution(sid, requestId, cursor.value, controller.signal);
          const wasInitial = !!initial;
          initial = undefined;
          if (response.status === 409 && wasInitial) {
            setTimeout(() => {
              if (epoch === streamEpochRef.current) void historyRef.current(sid);
            }, 0);
            return;
          }
          if (response.status === 404 && ++misses >= 3) {
            setTimeout(() => {
              if (epoch === streamEpochRef.current) void historyRef.current(sid);
            }, 0);
            throw Object.assign(new Error("Không tìm thấy lượt đang chạy. Kiểm tra nội dung đã lưu trong lịch sử."), { fatal: true });
          }
          if ([400, 401, 403, 422, 429].includes(response.status)) {
            throw Object.assign(new Error(`Không thể tiếp tục lượt chat (HTTP ${response.status}).`), { fatal: true });
          }
          updateAssistant(assistantId, msg => ({ ...msg, reconnecting: false }));
          const terminal = await readAgentStream(response, event => {
            if (epoch === streamEpochRef.current) processEventRef.current?.(event, assistantId);
          }, cursor, controller.signal);
          if (terminal || controller.signal.aborted) return;
          throw new Error("Chat stream disconnected");
        } catch (error: any) {
          initial = undefined; // Reconnect is always GET; never resend the question.
          if (controller.signal.aborted) return;
          if (error.fatal) throw error;
          updateAssistant(assistantId, msg => ({ ...msg, reconnecting: true }));
          await reconnectDelay(controller.signal, Math.min(5000, 1000 * ++retries));
        }
      }
    } catch (error: any) {
      if (!controller.signal.aborted && epoch === streamEpochRef.current) {
        updateAssistant(assistantId, msg => ({ ...msg, incomplete: true, content: msg.content || error.message }));
      }
    } finally {
      if (epoch === streamEpochRef.current) {
        abortRef.current = null; activeTurnRef.current = null;
        setIsStreaming(false); setIsThinking(false);
        updateAssistant(assistantId, msg => ({ ...msg, isStreaming: false, reconnecting: false }));
      }
    }
  }, []);

  // Page context declared by the page, gap-filled by the URL fallback so the
  // agent always knows which course the user is standing in (e.g. while the
  // course payload is still loading, or on pages that never declared one).
  const urlFallbackContext = useMemo(() => deriveContextFromPath(pathname), [pathname]);
  const effectivePageContext = useMemo(
    () => (urlFallbackContext ? { ...urlFallbackContext, ...(pageContext || {}) } : pageContext || undefined),
    [urlFallbackContext, pageContext],
  );
  const effectiveCourseId =
    courseId ?? (effectivePageContext?.courseId != null ? Number(effectivePageContext.courseId) : undefined);

  const loadHistory = useCallback(async (sid: string) => {
    const epoch = ++historyEpochRef.current;
    setIsLoadingHistory(true);
    try {
      const turn = await agentService.getActiveExecution(sid).catch(() => null);
      const history: AgentHistoryMessage[] = await agentService.getSessionMessages(sid);
      const mappedMessages: AgentMessage[] = history.map((m) => ({
        id: m.id,
        requestId: (m.metadata as any)?.request_id,
        dbId: Number(m.id) || undefined,
        feedback: m.feedback ?? null,
        role: m.role as any,
        content: m.content || "",
        timestamp: new Date(m.created_at).getTime(),
        toolActivities: m.metadata?.toolActivities || [],
        uiComponents: normalizeUIComponents(m.metadata?.uiComponents, m.metadata?.uiComponent),
        hitlRequest: m.metadata?.hitlRequest,
        context: m.metadata?.context,
        thinking: m.metadata?.thinking || "",
        references: m.metadata?.references || [],
        model: (m.metadata as any)?.model || undefined,
        chatMode: (m.metadata as any)?.chat_mode || undefined,
        incomplete: Boolean((m.metadata as any)?.incomplete),
        multiAgentLogs: (m.metadata as any)?.multiAgentLogs || [],
        critiqueReport: (m.metadata as any)?.critiqueReport,
        consolidation: (m.metadata as any)?.consolidation,
        spawningScore: (m.metadata as any)?.spawningScore,
        spawningBreakdown: (m.metadata as any)?.spawningBreakdown,
        decisionExplanation: m.metadata?.decisionExplanation,
      }));
      if (epoch !== historyEpochRef.current) return;
      setMessages(mappedMessages);
      if (turn?.status === "running") resumeRef.current(sid, turn.request_id, mappedMessages);
      else if (turn?.status === "interrupted" && !mappedMessages.some(message => message.role === "assistant" && message.requestId === turn.request_id)) {
        setMessages(prev => [...prev, { id: nextId(), role: "assistant", content: "Lượt trả lời bị gián đoạn trên server. Câu hỏi đã được giữ trong cuộc trò chuyện; hệ thống không tự gửi lại để tránh gọi model trùng.", timestamp: Date.now(), incomplete: true }]);
      }
    } catch (err) {
      console.error("Failed to load session history:", err);
      if (epoch === historyEpochRef.current && initialMessages && initialMessages.length > 0 && sid === initialSessionId) {
        setMessages(initialMessages);
      }
    } finally {
      if (epoch === historyEpochRef.current) setIsLoadingHistory(false);
    }
  }, [initialMessages, initialSessionId]);

  /**
   * Abort the current SSE stream.
   */
  const stopStreaming = useCallback(() => {
    const turn = activeTurnRef.current;
    if (!turn?.sessionId) { disconnectStream(); return; }
    // Keep reading until the server confirms cancellation with a terminal event.
    // Re-enabling Send before that could race the still-running session lock.
    void agentService.cancelExecution(turn.sessionId, turn.requestId)
      .catch(error => console.error("Could not stop chat execution:", error));
  }, [disconnectStream]);

  const switchSession = useCallback(async (newSessionId: string) => {
    disconnectStream();
    setSessionId(newSessionId);
    if (userId) rememberAgentSession(userId, agentType, newSessionId);
    if (!initialMessages || newSessionId !== initialSessionId) {
      setMessages([]);
    }
    await loadHistory(newSessionId);
  }, [disconnectStream, initialMessages, initialSessionId, loadHistory, userId, agentType]);

  // Load history only when the URL itself changes.  A local sidebar click
  // changes state before AgentChatPanel has time to replace the query string;
  // treating that stale URL as authoritative caused A -> B -> A redirect loops.
  useEffect(() => {
    if (userId && initialSessionId && initialSessionId !== consumedUrlSessionRef.current) {
      consumedUrlSessionRef.current = initialSessionId;
      if (initialSessionId === sessionId && messages.length > 0) return;
      switchSession(initialSessionId);
    }
  }, [userId, initialSessionId, sessionId, switchSession, messages.length]);

  const startNewChat = useCallback(async () => {
    disconnectStream();
    historyEpochRef.current++;
    const epoch = streamEpochRef.current;
    if (sessionId === null && messages.length === 0) {
      return;
    }
 
    if (!userId) {
      setSessionId(null);
      setMessages([]);
      return;
    }
 
    try {
      const res = await agentService.createNewSession({
        agent_type: agentType,
        course_id: effectiveCourseId,
      });
      if (epoch !== streamEpochRef.current) return;
      setSessionId(res.session_id);
      if (userId) rememberAgentSession(userId, agentType, res.session_id);
      setMessages([]);
      onSessionUpdated?.({
        sessionId: res.session_id,
        reason: res.reused ? "reused" : "new",
      });
    } catch (err) {
      console.error("Failed to start entirely new chat:", err);
      if (epoch !== streamEpochRef.current) return;
      setSessionId(null);
      setMessages([]);
    }
  }, [agentType, effectiveCourseId, userId, sessionId, messages.length, onSessionUpdated, disconnectStream]);

  /**
   * Send a message and process the SSE stream.
   */
  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isStreaming || isLoadingHistory || activeTurnRef.current) return;
      const requestId = crypto.randomUUID();
      activeTurnRef.current = { sessionId: sessionId || "", requestId };

      // Add user message
      const userMsg: AgentMessage = {
        id: nextId(),
        requestId,
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      // Add placeholder assistant message
      const assistantMsg: AgentMessage = {
        id: nextId(),
        requestId,
        role: "assistant",
        content: "",
        isStreaming: true,
        timestamp: Date.now(),
        thinkingSteps: [],
        toolActivities: [],
        thinking: "",
        references: [],
        chatMode,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);
      setIsThinking(true);

      const assistantId = assistantMsg.id;

      const sendEpoch = streamEpochRef.current;
      try {
        let sid = sessionId;
        if (!sid) {
          const created = await agentService.createNewSession({ agent_type: agentType, course_id: effectiveCourseId });
          sid = created.session_id;
          if (sendEpoch !== streamEpochRef.current) return;
          setSessionId(sid);
          onSessionUpdated?.({ sessionId: sid!, reason: "new" });
        }
        if (!sid || sendEpoch !== streamEpochRef.current) return;
        if (userId) rememberAgentSession(userId, agentType, sid);
        const requestPageContext = compactPageContext(effectivePageContext);
        await connectTurn(sid, requestId, assistantId, signal => fetch("/api/ai/agents/chat", {
          method: "POST", headers: { "Content-Type": "application/json" }, signal,
          body: JSON.stringify({
            message: text, agent_type: agentType, course_id: effectiveCourseId,
            session_id: sid, request_id: requestId, chat_mode: chatMode,
            ...(requestPageContext ? { page_context: requestPageContext } : {}),
            ...(systemContext ? { system_context: systemContext } : {}),
          }),
        }));
      } catch {
        if (sendEpoch === streamEpochRef.current) {
          updateAssistant(assistantId, msg => ({ ...msg, content: msg.content || "Không thể tạo lượt chat. Vui lòng kiểm tra kết nối.", incomplete: true, isStreaming: false }));
        }
      } finally {
        if (activeTurnRef.current?.requestId === requestId) {
          activeTurnRef.current = null;
          setIsStreaming(false); setIsThinking(false);
        }
      }
    },
    [agentType, effectiveCourseId, sessionId, isStreaming, isLoadingHistory, effectivePageContext, systemContext, chatMode, userId, connectTurn, onSessionUpdated],
  );

  /**
   * Process a single SSE event and update the assistant message.
   */
  function processEvent(event: AgentEvent, assistantId: string) {
    switch (event.type) {
      case "session":
        setSessionId(event.data.session_id);
        if (userId) rememberAgentSession(userId, agentType, event.data.session_id);
        if (event.data.chat_mode) {
          setChatMode(event.data.chat_mode as ChatMode);
        }
        if (event.data.is_new) {
          onSessionUpdated?.({
            sessionId: event.data.session_id,
            reason: "new",
          });
        }
        break;

      case "title_update":
        if (event.data.title) {
          onSessionUpdated?.({
            sessionId: event.session_id,
            title: event.data.title,
            reason: "title",
          });
        }
        break;

      case "thinking":
        setIsThinking(true);
        updateAssistant(assistantId, (msg) => {
          const delta = event.data.delta || "";
          const step = event.data.step;
          if (event.data.subagent_id) {
            return {
              ...msg,
              multiAgentLogs: (msg.multiAgentLogs || []).map(log =>
                log.subagentId === event.data.subagent_id
                  ? { ...log, thinking: log.thinking + delta }
                  : log
              ),
            };
          }
          let extra: Partial<AgentMessage> = {};
          if (step === "multi_agent_decision") {
            extra = {
              spawningScore: event.data.score,
              spawningBreakdown: event.data.breakdown,
            };
          }
          if (step === "decision_explanation") {
            extra = { decisionExplanation: event.data.explanation };
          }
          const currentExplanation = extra.decisionExplanation || msg.decisionExplanation;
          if (currentExplanation && event.data.retrieval_evidence) {
            extra.decisionExplanation = { ...currentExplanation, retrieval_evidence: event.data.retrieval_evidence };
          }
          return {
            ...msg,
            ...extra,
            model: event.data.model || msg.model,
            thinking: (msg.thinking || "") + delta,
            thinkingSteps: step ? [
              ...(msg.thinkingSteps || []),
              {
                step,
                detail: event.data.intent || event.data.token_estimate?.toString() || event.data.detail,
              },
            ] : (msg.thinkingSteps || []),
          };
        });
        break;

      case "context":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          context: event.data as any,
        }));
        break;

      case "subagent_spawn":
        updateAssistant(assistantId, (msg) => {
          const logs = msg.multiAgentLogs || [];
          if (logs.some((l) => l.subagentId === event.data.subagent_id)) {
            return msg;
          }
          return {
            ...msg,
            multiAgentLogs: [
              ...logs,
              {
                subagentId: event.data.subagent_id,
                role: event.data.role,
                task: event.data.task,
                status: "running",
                thinking: "",
              },
            ],
          };
        });
        break;

      case "subagent_thinking":
        updateAssistant(assistantId, (msg) => {
          const logs = msg.multiAgentLogs || [];
          return {
            ...msg,
            multiAgentLogs: logs.map((l) =>
              l.subagentId === event.data.subagent_id
                ? { ...l, thinking: l.thinking + (event.data.delta || "") }
                : l
            ),
          };
        });
        break;

      case "subagent_done":
        updateAssistant(assistantId, (msg) => {
          const logs = msg.multiAgentLogs || [];
          return {
            ...msg,
            multiAgentLogs: logs.map((l) =>
              l.subagentId === event.data.subagent_id
                ? { ...l, status: "completed", summary: event.data.summary }
                : l
            ),
          };
        });
        break;

      case "subagent_error":
        updateAssistant(assistantId, (msg) => {
          const logs = msg.multiAgentLogs || [];
          return {
            ...msg,
            multiAgentLogs: logs.map((l) =>
              l.subagentId === event.data.subagent_id
                ? { ...l, status: "failed", error: event.data.error }
                : l
            ),
          };
        });
        break;

      case "critique_phase":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          critiqueReport: {
            factuality_score: event.data.factuality_score,
            pedagogy_score: event.data.pedagogy_score,
            format_score: event.data.format_score,
            verdict: event.data.verdict,
            critique_report: event.data.critique_report,
          },
        }));
        break;

      case "context_consolidation":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          consolidation: {
            raw_tokens: event.data.raw_tokens,
            consolidated_tokens: event.data.consolidated_tokens,
            compression_ratio: event.data.compression_ratio,
          },
        }));
        break;

      case "text_delta":
        setIsThinking(false);
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          content: msg.content + (event.data.delta || ""),
          model: event.data.model || msg.model,
        }));
        break;

      case "text_reset":
        // Multi-agent revision/fallback: discard the streamed draft so the
        // corrected answer replaces it instead of appending.
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          content: "",
        }));
        break;

      case "tool_start":
        setIsThinking(false);
        updateAssistant(assistantId, (msg) => event.data.call_id && msg.toolActivities?.some(
          activity => activity.call_id === event.data.call_id,
        ) ? msg : ({
          ...msg,
          toolActivities: [
            ...(msg.toolActivities || []),
            {
              tool: event.data.tool,
              call_id: event.data.call_id,
              status: "running" as const,
              args: event.data.args,
            },
          ],
        }));
        break;

      case "tool_result":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          toolActivities: (msg.toolActivities || []).map((t) =>
            (event.data.call_id ? t.call_id === event.data.call_id : t.tool === event.data.tool && t.status === "running")
              ? {
                  ...t,
                  status: (event.data.status === "error"
                    ? "error"
                    : "done") as ToolActivity["status"],
                  message: event.data.message,
                }
              : t,
          ),
        }));
        break;

      case "ui_component":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          uiComponents: [...normalizeUIComponents(msg.uiComponents, msg.uiComponent), ...normalizeUIComponents(event.data)],
        }));
        break;

      case "clarification":
        setIsThinking(false);
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          content: event.data.question || msg.content,
          clarification: event.data as any,
          isStreaming: false,
        }));
        break;

      case "hitl_request":
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          hitlRequest: event.data as any,
        }));
        break;

      case "done":
        setIsThinking(false);
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          isStreaming: false,
          decisionExplanation: msg.decisionExplanation && event.data.retrieval_evidence
            ? { ...msg.decisionExplanation, retrieval_evidence: event.data.retrieval_evidence }
            : msg.decisionExplanation,
          references: event.data.references || msg.references,
          model: event.data.model || msg.model,
          chatMode: (event.data.chat_mode as ChatMode) || msg.chatMode || chatMode,
          incomplete: Boolean(event.data.incomplete),
          dbId: event.data.message_id ? Number(event.data.message_id) : msg.dbId,
        }));
        if (event.session_id) {
          onSessionUpdated?.({
            sessionId: event.session_id,
            reason: "activity",
          });
        }
        break;

      case "error":
        setIsThinking(false);
        updateAssistant(assistantId, (msg) => ({
          ...msg,
          dbId: event.data.message_id ? Number(event.data.message_id) : msg.dbId,
          content:
            msg.content || event.data.error || "Đã xảy ra lỗi.",
          incomplete:
            event.data.code !== "input_budget_exceeded" || Boolean(msg.content?.trim()),
          isStreaming: false,
        }));
        break;
    }
  }

  useEffect(() => {
    processEventRef.current = processEvent;
  });

  useEffect(() => {
    historyRef.current = loadHistory;
    resumeRef.current = (sid, requestId, history) => {
      disconnectStream();
      const existing = history.find(message => message.role === "assistant" && message.requestId === requestId);
      const id = existing?.id || `turn-${requestId}`;
      const placeholder: AgentMessage = { id, requestId, role: "assistant", content: "", timestamp: Date.now(),
        isStreaming: true, thinking: "", thinkingSteps: [], toolActivities: [], references: [] };
      setMessages(prev => existing ? prev.map(message => message.id === id ? placeholder : message) : [...prev, placeholder]);
      void connectTurn(sid, requestId, id);
    };
  }, [loadHistory, disconnectStream, connectTurn]);

  useEffect(() => {
    if (!userId) {
      if (restoredScopeRef.current) {
        restoredScopeRef.current = "";
        consumedUrlSessionRef.current = undefined;
        disconnectStream(); historyEpochRef.current++;
        setMessages([]); setSessionId(null);
      }
      return;
    }
    const scope = `${userId}:${agentType}`;
    if (restoredScopeRef.current === scope) return;
    const previousScope = restoredScopeRef.current;
    restoredScopeRef.current = scope;
    if (previousScope) { disconnectStream(); historyEpochRef.current++; setMessages([]); setSessionId(null); }
    if (initialSessionId) {
      rememberAgentSession(userId, agentType, initialSessionId);
      if (previousScope) void switchSession(initialSessionId);
      return;
    }
    const saved = storedAgentSession(userId, agentType);
    if (saved) void switchSession(saved);
  }, [userId, agentType, initialSessionId, switchSession, disconnectStream]);

  useEffect(() => {
    const recover = () => { if (sessionId && !activeTurnRef.current) void loadHistory(sessionId); };
    window.addEventListener("online", recover);
    window.addEventListener("focus", recover);
    return () => {
      window.removeEventListener("online", recover);
      window.removeEventListener("focus", recover);
    };
  }, [sessionId, loadHistory]);

  useEffect(() => () => {
    historyEpochRef.current++;
    restoredScopeRef.current = "";
    consumedUrlSessionRef.current = undefined;
    disconnectStream();
  }, [disconnectStream]);

  function updateAssistant(
    id: string,
    updater: (msg: AgentMessage) => AgentMessage,
  ) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? updater(m) : m)),
    );
  }

  const deleteSession = useCallback(async (sid: string) => {
    try {
      await agentService.deleteSession(sid);
      if (sid === sessionId) {
        disconnectStream();
        if (userId) rememberAgentSession(userId, agentType, null);
        setSessionId(null);
        setMessages([]);
      }
      onSessionUpdated?.({
        sessionId: sid,
        reason: "new",
      });
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  }, [sessionId, onSessionUpdated, disconnectStream, userId, agentType]);

  const renameSession = useCallback(async (sid: string, title: string) => {
    try {
      await agentService.renameSession(sid, title);
      onSessionUpdated?.({
        sessionId: sid,
        title,
        reason: "title",
      });
    } catch (err) {
      console.error("Failed to rename session:", err);
    }
  }, [onSessionUpdated]);

  const clearChat = useCallback(() => {
    disconnectStream();
    if (userId) rememberAgentSession(userId, agentType, null);
    setMessages([]);
    setSessionId(null);
  }, [disconnectStream, userId, agentType]);

  return {
    messages,
    sessionId,
    chatMode,
    setChatMode,
    isStreaming,
    isThinking,
    isLoadingHistory,
    sendMessage,
    stopStreaming,
    clearChat,
    switchSession,
    startNewChat,
    deleteSession,
    renameSession,
  };
}
