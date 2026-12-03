"use client";

import { useState, useEffect, useRef, memo } from "react";
import { cn } from "@/lib/utils";
import { selectCitedReferences } from "@/lib/agent-citations";
import { Wrench, Check, AlertCircle, ChevronDown, ChevronRight, Cpu, Layers, Sparkles, BookmarkPlus, Loader2, Copy, ThumbsUp, ThumbsDown, RefreshCw, BookOpen, AlertTriangle, Zap, Compass, Brain } from "lucide-react";
import type { AgentMessage, AIReference, HITLRequestData } from "@/types";
import { AgentThinkingIndicator } from "./AgentThinkingIndicator";
import { ClarificationCard } from "./ClarificationCard";
import { WidgetRenderer } from "./WidgetRenderer";
import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import { ActionApprovalCard } from "./ActionApprovalCard";
import { AgentDecisionDetails } from "./AgentDecisionDetails";
import { saveNotebookEntry, notifyNotebookChanged, sendFeedback } from "@/services/ai/agentService";
import { SaveToWorkspaceButton } from "@/features/workspace/components/SaveToWorkspaceButton";
import { mentorNoteSources, mentorNoteTitle } from "@/features/workspace/utils/mentorNote";
import { lmsService } from "@/services/lms/lmsService";
import { usePageContext } from "@/hooks/common/usePageContext";
import { ReferencePreview } from "./ReferencePreview";

interface AgentMessageItemProps {
  message: AgentMessage;
  question?: string;
  /** Hide persistence and feedback actions in public, local previews. */
  readOnly?: boolean;
  onClarificationSelect?: (option: string) => void;
  isSelectedForLogs?: boolean;
  onSelectForLogs?: () => void;
  onActionApprove?: (request: HITLRequestData) => void;
  onActionReject?: (request: HITLRequestData) => void;
  /** Active session id - required to persist thumbs feedback. */
  sessionId?: string | null;
}


export const AgentMessageItem = memo(function AgentMessageItem({
  message,
  question,
  onClarificationSelect,
  isSelectedForLogs = false,
  onSelectForLogs,
  onActionApprove,
  onActionReject,
  sessionId,
  readOnly = false,
}: AgentMessageItemProps) {
  const isUser = message.role === "user";
  const citedReferences = isUser || message.isStreaming ? [] : selectCitedReferences(message.content || "", message.references || []);
  const pageContext = usePageContext();
  const [showThinking, setShowThinking] = useState(false);
  const [showTrace, setShowTrace] = useState(false);
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(message.feedback ?? null);
  const [showReferences, setShowReferences] = useState(false);

  const [feedbackPending, setFeedbackPending] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const feedbackLock = useRef(false);
  useEffect(() => { setFeedback(message.feedback ?? null); }, [message.id, message.feedback]);
  const rateMessage = async (rating: "like" | "dislike") => {
    if (feedbackLock.current || !sessionId || !message.dbId || message.isStreaming) return;
    feedbackLock.current = true;
    setFeedbackPending(true);
    setFeedbackError("");
    const next = feedback === rating ? null : rating;
    try {
      await sendFeedback({ messageId: message.dbId, sessionId, rating: next });
      setFeedback(next);
    } catch {
      setFeedbackError("Chưa lưu được đánh giá. Vui lòng thử lại.");
    } finally {
      feedbackLock.current = false;
      setFeedbackPending(false);
    }
  };

  const handleCopyContent = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy message", err);
    }
  };

  const toggleLog = (id: string) => {
    setExpandedLogs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const logs = message.multiAgentLogs || [];
  const score = message.spawningScore ?? 0.0;
  const consolidation = message.consolidation;
  const critique = message.critiqueReport;
  const didSpawn = message.decisionExplanation?.multi_agent_executed ?? logs.length > 0;

  const hasRunningLogs = logs.some((l) => l.status === "running");
  const uiComponents = Array.isArray(message.uiComponents)
    ? message.uiComponents.filter((component) => component && typeof component.component === "string")
    : message.uiComponent && typeof message.uiComponent.component === "string"
      ? [message.uiComponent]
      : [];

  const saveResponseToNotebook = async () => {
    if (!message.content || savingNote || noteSaved) return;
    setSavingNote(true);
    try {
      const plainTitle = message.content.replace(/[#*_`]/g, "").split("\n").find(Boolean)?.trim() || "Ghi chú từ AI";
      await saveNotebookEntry({
        title: plainTitle.slice(0, 100),
        content: message.content,
        courseId: message.context?.course_id ?? pageContext?.courseId ?? undefined,
      });
      setNoteSaved(true);
      notifyNotebookChanged();
    } catch (error) {
      console.error("Failed to save AI response to notebook", error);
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div
      className={cn(
        "flex gap-3 w-full",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "space-y-1 transition-all duration-200",
          isUser ? "max-w-[85%] md:max-w-[80%] lg:max-w-[85%] items-end" : "w-full max-w-full items-start"
        )}
      >
        {!isUser && message.reconnecting && (
          <p role="status" className="text-xs text-muted-foreground">Đang kết nối lại. AI vẫn tiếp tục xử lý câu hỏi này.</p>
        )}
        {!isUser && message.isStreaming && message.model && (
          <div className="mb-2 text-xs text-slate-500 dark:text-slate-400" title="Model đang xử lý lượt này">
            Đang xử lý · <span className="font-medium">{message.model}</span>
          </div>
        )}
        {!isUser && message.toolActivities && message.toolActivities.length > 0 && (
          <div className="space-y-1 mb-2">
            {message.toolActivities.map((t, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border",
                  t.status === "running"
                    ? "bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse"
                    : t.status === "error"
                    ? "bg-red-500/5 border-red-500/20 text-red-600 dark:text-red-400"
                    : "bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                )}
              >
                {t.status === "running" ? (
                  <Wrench className="w-3 h-3 animate-spin" />
                ) : t.status === "error" ? (
                  <AlertCircle className="w-3 h-3" />
                ) : (
                  <Check className="w-3 h-3" />
                )}
                <span className="font-semibold">{t.tool}</span>
                {t.message && <span className="opacity-70">- {t.message}</span>}
              </div>
            ))}
          </div>
        )}

        {!isUser && message.isStreaming && !message.content && !message.thinking && (
          <AgentThinkingIndicator steps={message.thinkingSteps} />
        )}

        {!isUser && message.thinking && (
          <div className="w-full border-l-2 border-blue-500/40 dark:border-cyan-400/40 pl-3.5 py-1 mb-3 space-y-1.5 transition-all">
            <button
              type="button"
              aria-expanded={showThinking}
              onClick={() => setShowThinking(!showThinking)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-cyan-400 hover:text-blue-600 dark:hover:text-cyan-300 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                {message.isStreaming && !message.content && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                )}
                <span className={cn("relative inline-flex rounded-full h-2 w-2", message.isStreaming && !message.content ? "bg-cyan-400" : "bg-slate-400 dark:bg-cyan-500/50")}></span>
              </span>
              <span className="font-mono tracking-wider uppercase text-xs">Tiến trình suy nghĩ AI</span>
              {showThinking ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {showThinking && (
              <div className="pt-1 text-xs text-slate-600 dark:text-cyan-300 font-mono whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
                {message.thinking}
                {message.isStreaming && !message.content && <span className="animate-pulse text-cyan-400 font-bold">▋</span>}
              </div>
            )}
          </div>
        )}

        {message.content && (
          <div
            className={cn(
              "text-[14px] leading-relaxed transition-all duration-200",
              isUser
                ? "px-4 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white rounded-br-sm shadow-xs whitespace-pre-wrap break-words"
                : "px-1 py-1 bg-transparent text-slate-800 dark:text-slate-100"
            )}
          >
            {isUser ? (
              <MarkdownRenderer content={message.content} variant="chat-user" />
            ) : (
              <MarkdownRenderer
                content={message.content + (message.isStreaming ? ' ▊' : '')}
                variant="chat"
              />
            )}
          </div>
        )}

        {!isUser && message.incomplete && !message.isStreaming && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/20 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
            <span>
              Câu trả lời chưa hoàn tất do đạt giới hạn sinh nội dung hoặc kết nối bị gián đoạn.
              Bạn có thể yêu cầu tiếp tục.
            </span>
          </div>
        )}

        {!isUser && !message.isStreaming && !!message.references?.length && (
          <ReferencesList
            references={message.references}
            citedReferences={citedReferences}
            readOnly={readOnly}
            expanded={showReferences}
            onToggle={() => setShowReferences((v) => !v)}
          />
        )}

        {!readOnly && !isUser && message.content && !message.isStreaming && (
          <div className="flex flex-wrap items-center justify-between gap-2 ml-1 pt-1.5 mt-1.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <SaveToWorkspaceButton
                title={mentorNoteTitle(question, message.content)}
                markdown={message.content}
                sourceCount={Math.min(citedReferences.length, 30)}
                resolveSources={() => mentorNoteSources(citedReferences, async (contentId) => {
                  const { data: content } = await lmsService.getContent(contentId);
                  if (!content?.section_id) return;
                  const result = await lmsService.getSection(content.section_id);
                  const courseId = (result?.data ?? result)?.course_id;
                  if (Number.isSafeInteger(courseId) && courseId > 0)
                    return `/lms/student/courses/${courseId}/learn?contentId=${contentId}`;
                })}
              />
              <button
                type="button"
                onClick={handleCopyContent}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-[#162644] dark:hover:text-cyan-400 transition-colors cursor-pointer active:scale-95"
                title="Sao chép câu trả lời"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Đã sao chép" : "Sao chép"}</span>
              </button>

              <button
                type="button"
                onClick={saveResponseToNotebook}
                disabled={savingNote || noteSaved}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-blue-600 disabled:cursor-default disabled:text-emerald-600 dark:hover:bg-[#162644] dark:disabled:text-emerald-400 transition-colors cursor-pointer active:scale-95"
                title="Lưu vào Notebook học tập"
              >
                {savingNote ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                <span>{noteSaved ? "Đã lưu Notebook" : "Lưu ghi chú"}</span>
              </button>

              <div className="flex items-center gap-0.5 border-l border-slate-200 dark:border-blue-500/15 pl-1.5 ml-0.5">
                <button
                  type="button"
                  onClick={() => rateMessage("like")}
                  disabled={feedbackPending || !message.dbId || !sessionId || message.isStreaming}
                  aria-pressed={feedback === "like"}
                  className={cn(
                    "p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer active:scale-95",
                    feedback === "like" && "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                  )}
                  title="Hữu ích"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => rateMessage("dislike")}
                  disabled={feedbackPending || !message.dbId || !sessionId || message.isStreaming}
                  aria-pressed={feedback === "dislike"}
                  className={cn(
                    "p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer active:scale-95",
                    feedback === "dislike" && "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40"
                  )}
                  title="Chưa tốt"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {feedbackError && <span role="alert" className="text-xs text-rose-600 dark:text-rose-400">{feedbackError}</span>}

              {onClarificationSelect && (
                <button
                  type="button"
                  onClick={() => onClarificationSelect("Tạo lại câu trả lời khác chi tiết hơn")}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-[#162644] dark:hover:text-cyan-400 transition-colors cursor-pointer active:scale-95 border-l border-slate-200 dark:border-blue-500/15 ml-1 pl-2"
                  title="Yêu cầu AI tạo lại đáp án mới"
                >
                  <RefreshCw className="w-3 h-3 text-slate-400" />
                  <span>Thử lại</span>
                </button>
              )}

              {message.model && (
                <span
                  className="ml-1 inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-400 dark:bg-[#12223A] dark:text-slate-500 border-l border-slate-200 dark:border-blue-500/15"
                  title="Model tạo ra câu trả lời này"
                >
                  {message.model}
                </span>
              )}

              {message.chatMode && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium border transition-colors",
                    message.chatMode === "flash" &&
                      "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
                    message.chatMode === "standard" &&
                      "bg-blue-500/10 text-blue-700 dark:text-cyan-300 border-blue-500/25",
                    message.chatMode === "deep" &&
                      "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25",
                  )}
                  title={`Chế độ: ${
                    message.chatMode === "flash"
                      ? "Nhanh (Flash)"
                      : message.chatMode === "standard"
                      ? "Chuẩn (Standard)"
                      : "Sâu (Deep Thinking)"
                  }`}
                >
                  {message.chatMode === "flash" && <Zap className="w-2.5 h-2.5 text-amber-500" />}
                  {message.chatMode === "standard" && <Compass className="w-2.5 h-2.5 text-blue-500 dark:text-cyan-400" />}
                  {message.chatMode === "deep" && <Brain className="w-2.5 h-2.5 text-purple-500" />}
                  <span>
                    {message.chatMode === "flash"
                      ? "Flash"
                      : message.chatMode === "standard"
                      ? "Chuẩn"
                      : "Sâu"}
                  </span>
                </span>
              )}
            </div>

            {onSelectForLogs && (message.spawningScore !== undefined || (message.multiAgentLogs && message.multiAgentLogs.length > 0)) && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onSelectForLogs}
                  className={cn(
                    "flex items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-semibold transition-all duration-200 border active:scale-95 cursor-pointer",
                    isSelectedForLogs
                      ? "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-cyan-500/30 text-blue-600 dark:text-cyan-400"
                      : "bg-transparent border-slate-200/60 dark:border-blue-500/15 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162644]"
                  )}
                  title="Đồng bộ hóa vết xử lý sang Console Debugger"
                >
                  <Cpu className="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400" />
                  <span>{isSelectedForLogs ? "Đang đồng bộ Console" : "Đồng bộ Console"}</span>
                </button>

                <button
                  type="button"
                  aria-expanded={showTrace}
                  onClick={() => setShowTrace(!showTrace)}
                  className={cn(
                    "flex items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-semibold transition-all duration-200 border active:scale-95 cursor-pointer",
                    showTrace
                      ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400"
                      : "bg-transparent border-slate-200/60 dark:border-blue-500/15 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162644]"
                  )}
                  title="Hiện nhật ký giải trình xử lý Multi-Agent inline"
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                  <span>{showTrace ? "Ẩn vết" : "Vết xử lý"}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {!isUser && (message.spawningScore !== undefined || (message.multiAgentLogs && message.multiAgentLogs.length > 0)) && (
          <div className="w-full mt-2.5 pt-1">
            <button
              type="button"
              aria-expanded={showTrace}
              onClick={() => setShowTrace(!showTrace)}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors"
            >
              <Cpu className={cn("w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400", hasRunningLogs && "animate-pulse")} />
              <span>Nhật ký xử lý AI ({didSpawn ? "Multi-Agent" : "Single-Agent"})</span>
              {hasRunningLogs && (
                <span className="ml-1 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-cyan-400 text-xs font-bold rounded animate-pulse">
                  Đang chạy...
                </span>
              )}
              {showTrace ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {showTrace && (
              <div className="mt-2 space-y-3 text-xs text-slate-600 dark:text-slate-400 border-l-2 border-indigo-200 dark:border-indigo-500/20 pl-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <span>Khởi tạo Agent</span>
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-xs font-semibold",
                      didSpawn 
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400" 
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    )}>
                      S-Score: {score.toFixed(3)}
                    </span>
                  </div>
                  <AgentDecisionDetails breakdown={message.spawningBreakdown} explanation={message.decisionExplanation} />
                </div>

                {consolidation && (
                  <div className="space-y-0.5 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-bold text-slate-500">
                        <Layers className="w-3 h-3 text-orange-500" /> Nén RAG:
                      </span>
                      <span className="font-medium text-orange-600 dark:text-orange-400">{consolidation.consolidated_tokens} / {consolidation.raw_tokens} tokens ({consolidation.compression_ratio}% nén)</span>
                    </div>
                  </div>
                )}

                {/* 3. Sub-agents timeline */}
                {logs.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Trình tự Sub-Agent:</div>
                    <div className="space-y-1.5">
                      {logs.map((log) => {
                        const logExpanded = expandedLogs[log.subagentId] ?? true;
                        const isRunning = log.status === "running";
                        const isCompleted = log.status === "completed";
                        const isFailed = log.status === "failed";

                        return (
                          <div key={log.subagentId} className="space-y-1">
                            <button
                              onClick={() => toggleLog(log.subagentId)}
                              className="w-full flex items-center justify-between hover:text-blue-600 dark:hover:text-cyan-400 text-left transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <span className={cn(
                                  "w-2 h-2 rounded-full flex-shrink-0",
                                  isRunning && "bg-blue-500 animate-pulse",
                                  isCompleted && "bg-emerald-500",
                                  isFailed && "bg-rose-500"
                                )} />
                                <span className="font-bold text-slate-700 dark:text-slate-300 text-xs font-mono">{log.role}</span>
                                <span className="text-xs text-slate-400 truncate max-w-[180px]">{log.task}</span>
                              </div>
                              <span className={cn(
                                "px-1.5 py-0.5 rounded text-xs font-bold uppercase font-mono",
                                isRunning && "text-blue-600 dark:text-cyan-400 animate-pulse",
                                isCompleted && "text-emerald-600 dark:text-emerald-400",
                                isFailed && "text-rose-600 dark:text-rose-400"
                              )}>
                                {isRunning ? "Running" : isCompleted ? "Done" : "Failed"}
                              </span>
                            </button>

                            {logExpanded && log.thinking && (
                              <div className="ml-4 pl-2 border-l border-slate-200 dark:border-blue-500/20 text-cyan-400 font-mono text-xs whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto scrollbar-thin">
                                {log.thinking}
                                {isRunning && <span className="animate-pulse text-blue-400 font-bold">▋</span>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Critique Report */}
                {critique && (
                  <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-bold text-slate-500">
                        <Sparkles className="w-3 h-3 text-purple-500" /> Critique:
                      </span>
                      <span className={cn(
                        "font-bold uppercase text-xs",
                        critique.verdict === "approve" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      )}>
                        {critique.verdict === "approve" ? "Đã thông qua" : "Cần sửa đổi"}
                      </span>
                    </div>
                    {critique.critique_report && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {critique.critique_report}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Clarification options */}
        {message.clarification &&
          message.clarification.options.length > 0 &&
          onClarificationSelect && (
            <ClarificationCard
              question={message.clarification.question}
              options={message.clarification.options}
              onSelect={onClarificationSelect}
            />
          )}

        {/* Dynamic UI widget */}
        {uiComponents.map((component, index) => (
          <WidgetRenderer key={`${component.component}-${index}`} data={component} />
        ))}

        {/* HITL widget (reuses WidgetRenderer if ui_instruction present) */}
        {message.hitlRequest?.ui_instruction && (
          <WidgetRenderer data={message.hitlRequest.ui_instruction} />
        )}

        {/* Generic approval is used for navigation/future actions. Draft widgets
            retain their own edit-and-save flow to prevent accidental writes. */}
        {message.hitlRequest && !message.hitlRequest.ui_instruction && (
          <ActionApprovalCard
            request={message.hitlRequest}
            onApprove={onActionApprove}
            onReject={onActionReject}
          />
        )}
      </div>


    </div>
  );
});


/**
 * Collapsible citation list for an assistant turn. Indices match the [n]
 * markers the model was instructed to place inline, which map 1:1 to the
 * backend's per-turn ReferenceLedger order.
 */
function ReferencesList({
  references,
  citedReferences,
  readOnly,
  expanded,
  onToggle,
}: {
  references: AIReference[];
  citedReferences: AIReference[];
  readOnly?: boolean;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [preview, setPreview] = useState<AIReference | null>(null);
  const citedNumbers = new Set(citedReferences.map(ref => ref.citation_number));
  if (!references.length) return null;

  return (
    <div className="mt-2 w-full">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-[#162644] dark:hover:text-cyan-400 transition-colors cursor-pointer active:scale-95"
        title="Nguồn đã truy xuất; các nguồn được trích dẫn có nhãn riêng"
        aria-expanded={expanded}
      >
        <BookOpen className="h-3.5 w-3.5" />
        <span>Nguồn tham chiếu ({references.length})</span>
        {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>

      {expanded && (
        <ol className="mt-1.5 space-y-1.5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 dark:border-blue-500/15 dark:bg-[#0B1830]/60">
          {references.map((ref, i) => {
            const isWeb = ref.source_type === "web";
            return (
              <li key={`${i}-${ref.title}`} className="flex items-start gap-2 text-xs">
                <span className="mt-0.5 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded bg-blue-100 px-1 text-[10px] font-bold text-blue-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  {ref.citation_number ?? i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <button type="button" onClick={() => setPreview(ref)} className="text-left font-semibold text-blue-600 hover:underline focus-visible:underline dark:text-cyan-400 line-clamp-1" aria-label={`Xem nguồn ${ref.citation_number ?? i + 1}: ${ref.title}`}>
                      {ref.title}
                    </button>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">{citedNumbers.has(ref.citation_number ?? i + 1) ? "Đã trích dẫn" : "Đã truy xuất"}</span>
                    <span
                      className={cn(
                        "rounded px-1 py-px text-[10px] font-semibold uppercase",
                        isWeb
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                      )}
                    >
                      {isWeb ? "Web" : "Tài liệu"}
                    </span>
                    {!isWeb && ref.page_number != null && (
                      <span className="text-slate-400">tr.{ref.page_number}</span>
                    )}
                    {!isWeb && ref.relevance_score > 0 && (
                      <span className="text-slate-400">
                        {(ref.relevance_score * 100).toFixed(0)}% khớp
                      </span>
                    )}
                  </div>
                  {ref.content && (
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {ref.content}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <ReferencePreview reference={preview} onClose={() => setPreview(null)} readOnly={readOnly} />
    </div>
  );
}
