/**
 * agent.ts
 * TypeScript interfaces for the Multi-Agent Chat system.
 *
 * Maps 1:1 to the backend AgentEvent / AgentEventType enums in
 * ai-service/app/agents/events.py.
 */

// ── SSE Event Types ─────────────────────────────────────────────────────────

export type AgentEventType =
  | "text_delta"
  | "text_reset"
  | "thinking"
  | "context"
  | "scope"
  | "tool_start"
  | "tool_result"
  | "ui_component"
  | "clarification"
  | "hitl_request"
  | "session"
  | "title_update"
  | "subagent_spawn"
  | "subagent_thinking"
  | "subagent_done"
  | "subagent_error"
  | "critique_phase"
  | "context_consolidation"
  | "done"
  | "error";

export type ChatMode = "flash" | "standard" | "deep";

export interface AgentEvent {
  type: AgentEventType;
  data: Record<string, any>;
  session_id: string;
  turn_id?: string;
}

// ── Multi-Agent Logging Types ───────────────────────────────────────────────

export interface SubAgentLog {
  subagentId: string;
  role: string;
  task: string;
  status: "running" | "completed" | "failed";
  thinking: string;
  summary?: string;
  error?: string;
}

export interface CritiqueReportData {
  factuality_score: number;
  pedagogy_score: number;
  format_score: number;
  verdict: "approve" | "needs_revision";
  critique_report: string;
}

export interface ConsolidationData {
  raw_tokens: number;
  consolidated_tokens: number;
  compression_ratio: number;
}

/** Bounded, server-produced evidence summary for this answer. */
export interface AgentDecisionExplanation {
  retrieval_evidence?: {
    retrieval_calls: number;
    received_entries: number;
    unique_sources: number;
    prepared_sources: number;
    excerpted_sources: number;
    cited_sources: number;
    reader_batches?: number;
    reader_complete_sources?: number;
    reader_verified_quotes?: number;
    reader_pending_segments?: number;
    reader_unexamined_sources?: number;
  };
  mode: ChatMode;
  multi_agent_executed: boolean;
  intent: string;
  personalization_requested: boolean;
  personalization_context_prepared?: boolean;
  memory_forwarded?: boolean;
  profile_fetch_status?: "not_requested" | "not_applicable" | "no_course" | "budget_limited" | "loaded" | "empty" | "error";
  conversation_messages_available?: number;
  conversation_history_excerpted?: boolean;
  conversation_turns_used: number;
  conversation_tokens: number;
  durable_memory_used: number;
  past_episodes_used: number;
  profile_status: "used" | "available_not_used" | "unavailable";
  course_profile?: {
    completed_lessons: number;
    attempted_lessons: number;
    check_accuracy: number;
    quick_checks: number;
  };
  learner_snapshot?: {
    due_count: number;
    weak: { name: string; mastery: number }[];
    strong: string[];
  };
}

export interface AgentSpawningBreakdown {
  c_ratio?: number;
  d_intent?: number;
  r_docs?: number;
  v_need?: number;
  p_ctx?: number;
  depth_signal?: number;
  score?: number;
  triggered_by?: string[];
  jev_decomposition?: number;
  jev_promoted?: boolean;
}

// ── Chat Messages ───────────────────────────────────────────────────────────

export interface UIComponentData {
  component: string;
  props: Record<string, any>;
}

export interface ClarificationData {
  question: string;
  options: (string | { label: string; value: string })[];
  missing?: string[];
}

export interface HITLRequestData {
  tool: string;
  message: string;
  data: Record<string, any>;
  ui_instruction?: UIComponentData;
}

/** Verified (not merely browser-supplied) context used for this turn. */
export interface AgentContextData {
  status: "current_page" | "single_course" | "named_course" | "global" | "needs_course_choice" | "needs_course_navigation";
  course_id?: number | null;
  confidence: number;
  reason: string;
  snapshot: {
    page_type: string;
    route?: string | null;
    role?: string | null;
    course_name?: string | null;
    section_name?: string | null;
    content_title?: string | null;
  };
}

export interface ToolActivity {
  tool: string;
  call_id?: string;
  status: "running" | "done" | "error";
  args?: Record<string, any>;
  message?: string;
}

export interface AIReference {
  citation_number?: number;
  title: string;
  content: string;
  relevance_score: number;
  source_type: "material" | "web";
  media_type?: string;
  start_time_sec?: number;
  end_time_sec?: number;
  url?: string;
  page_number?: number;
  content_id?: number;
  node_id?: number;
}

export interface AgentMessage {
  id: string;
  requestId?: string;
  /** Persisted DB id (available once the turn is saved / from history). */
  dbId?: number;
  feedback?: "like" | "dislike" | null;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  reconnecting?: boolean;
  timestamp: number;

  /** Thinking steps emitted during intent/memory phases. */
  thinkingSteps?: { step: string; detail?: string }[];

  /** Tool calls made during this turn. */
  toolActivities?: ToolActivity[];

  /** Dynamic widgets injected by tool results (one turn may produce many). */
  uiComponents?: UIComponentData[];

  /** Legacy single-widget field, retained to render existing chat history. */
  uiComponent?: UIComponentData;

  /** Clarification question from the agent. */
  clarification?: ClarificationData;

  /** HITL approval request (teacher agent only). */
  hitlRequest?: HITLRequestData;

  /** Context resolved and access-checked by the server for this turn. */
  context?: AgentContextData;

  /** Cumulative real-time thinking process text (Chain of Thought). */
  thinking?: string;

  /** Cumulative references retrieved during this turn. */
  references?: AIReference[];

  /** Provider/model id that produced this answer (from DONE event). */
  model?: string;

  /** Active chat mode for this turn (flash, standard, deep). */
  chatMode?: ChatMode;

  /** True when the turn hit the processing limit before completing. */
  incomplete?: boolean;

  /** Multi-Agent execution steps & metrics */
  multiAgentLogs?: SubAgentLog[];
  critiqueReport?: CritiqueReportData;
  consolidation?: ConsolidationData;
  spawningScore?: number;
  spawningBreakdown?: AgentSpawningBreakdown;
  decisionExplanation?: AgentDecisionExplanation;
}

// ── Request / Response ──────────────────────────────────────────────────────

export interface AgentChatRequest {
  /** Stable UUID for a resumable turn; requires an existing session. */
  request_id?: string;
  message: string;
  agent_type: "teacher" | "mentor";
  user_id: number;
  course_id?: number;
  session_id?: string;
  chat_mode?: ChatMode;

  /** Structured in-page context fed by the ChatSidebar. */
  page_context?: Record<string, any>;

  /**
   * Out-of-band system context - used by the Quick Action Panel "Ask AI"
   * button to invisibly inject the current micro-lesson body so the model
   * grounds its answer in the exact lesson the student is reading.
   */
  system_context?: AgentSystemContext;
}

/** Hidden system context for the Quick Action Panel "Ask AI" flow. */
export interface AgentSystemContext {
  lesson_id?: number;
  lesson_title?: string;
  node_id?: number;
  course_id?: number;
  /** Verbatim Markdown body of the active micro-lesson. */
  lesson_text?: string;
}

export interface AgentSession {
  session_id: string;
  title?: string;
  agent_type: "teacher" | "mentor";
  course_id?: number;
  turn_count: number;
  last_active_at?: string;
  created_at?: string;
}

export interface AgentHistoryMessage {
  feedback?: "like" | "dislike" | null;
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  metadata?: {
    toolActivities?: ToolActivity[];
    uiComponent?: UIComponentData;
    uiComponents?: UIComponentData[];
    hitlRequest?: HITLRequestData;
    context?: AgentContextData;
    thinking?: string;
    references?: AIReference[];
    model?: string;
    chat_mode?: ChatMode;
    incomplete?: boolean;
    spawningScore?: number;
    spawningBreakdown?: AgentSpawningBreakdown;
    decisionExplanation?: AgentDecisionExplanation;
  };
  created_at: string;
}
