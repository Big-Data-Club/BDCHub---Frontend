"use client";

/**
 * Content Studio: HTML/PDF slides, Markdown lessons and narrated video.
 * Flow: Collect → Plan (LLM, editable) → Generate → Review & Publish.
 */
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "@/lib/tenant/navigation";
import {
  Wand2, FileText, Presentation, BookOpen, Plus,
  Loader2, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight,
  Save, Rocket, Eye, RefreshCw, Layers, Video,
} from "lucide-react";
import { studioService, type StudioProject, type StudioSection, type StudioProjectSummary } from "@/services/ai/studioService";
import lmsService from "@/services/lms/lmsService";
import { useLearningScope } from "@/hooks/lms/teacher/useLearningScope";
import { LearningScopePicker } from "@/components/lms/shared/LearningScopePicker";
import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import AIRevisionPanel from "@/components/lms/teacher/AIRevisionPanel";
import { cn } from "@/lib/utils";

import { StudioVideoDelivery } from "./StudioVideoDelivery";

const THEMES = [
  { value: "google", label: "Google · sáng, rõ nét" },
  { value: "apple", label: "Apple · tối giản" },
  { value: "microsoft", label: "Microsoft · kỹ thuật" },
  { value: "nvidia", label: "NVIDIA · nền tối" },
];

const STEPS = ["Thu thập", "Lên kế hoạch", "Tạo nội dung", "Xem trước & Đăng tải"];

export function StudioWorkspace() {
  const { courseId: courseIdParam } = useParams<{ courseId: string }>();
  const router = useRouter();
  const courseId = Number(courseIdParam);

  const [step, setStep] = useState(0);
  const [recentProjects, setRecentProjects] = useState<StudioProjectSummary[]>([]);
  const [restoring, setRestoring] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [project, setProject] = useState<StudioProject | null>(null);
  const [kind, setKind] = useState<"slides" | "document" | "report" | "video">("slides");
  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState("google");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [slideCount, setSlideCount] = useState(8);

  // collect
  const scope = useLearningScope(courseId);
  const [pasteText, setPasteText] = useState("");
  const [addingSource, setAddingSource] = useState(false);
  const [collectError, setCollectError] = useState("");

  // plan / generate
  const [busy, setBusy] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [dirtyDraft, setDirtyDraft] = useState<{ title: string; key_points: string[]; slide_bullets: string[]; narration: string } | null>(null);

  // publish
  const [sections, setSectionsList] = useState<{ id: number; title: string }[]>([]);
  const [sectionId, setSectionId] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [youtubeUploadId, setYoutubeUploadId] = useState<string>();
  const [clock, setClock] = useState(Date.now());
  useEffect(() => { setYoutubeUploadId(undefined); }, [project?.id, project?.current_job_id]);

  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 5000); return () => clearInterval(timer); }, []);

  const restoreProject = useCallback((p: StudioProject) => {
    if (p.course_id !== courseId) throw new Error("Dự án không thuộc khóa học này.");
    setProject(p); setKind(p.kind); setTitle(p.title); setBusy(null); setError("");
    setTheme(p.settings.theme || "google"); setAspectRatio(p.settings.aspect_ratio || "16:9");
    setSlideCount(p.plan?.sections.length || 8); setWarnings(p.settings.planning_warnings ?? []);
    setEditIdx(null); setDirtyDraft(null);
    setStep(p.status === "planned" ? 1 : p.status === "planning" || p.status === "generating" ? 2 : p.status === "ready" || (p.status === "failed" && p.plan) ? 3 : 0);
    const url = new URL(window.location.href); url.searchParams.set("project", p.id);
    window.history.replaceState(null, "", url);
  }, [courseId]);

  useEffect(() => {
    lmsService.listSections(courseId)
      .then((res) => setSectionsList((res?.data ?? []).map((s: any) => ({ id: s.id, title: s.title }))))
      .catch(() => {});
  }, [courseId]);

  useEffect(() => {
    let cancelled = false;
    setRestoring(true); setHistoryError("");
    const recover = async () => {
      try {
        const saved = new URLSearchParams(window.location.search).get("project");
        const { projects, project: resumed } = await studioService.recoverProject(courseId, saved);
        if (cancelled) return;
        setRecentProjects(projects);
        if (resumed) restoreProject(resumed);
      } catch {
        if (!cancelled) setHistoryError("Không tải được dự án đã lưu. Kết nối lại rồi thử tải lại; job đã nhận vẫn chạy trên máy chủ.");
      } finally { if (!cancelled) setRestoring(false); }
    };
    void recover();
    return () => { cancelled = true; };
  }, [courseId, historyRefresh, restoreProject]);

  const openProject = async (id: string) => {
    setRestoring(true); setHistoryError("");
    try { restoreProject(await studioService.getProject(id)); }
    catch { setHistoryError("Không mở được dự án. Vui lòng thử lại."); }
    finally { setRestoring(false); }
  };


  const projectId = project?.id;
  const projectStatus = project?.status;
  useEffect(() => {
    if (!projectId || !projectStatus || !["planning", "generating"].includes(projectStatus)) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const p = await studioService.getProject(projectId);
        if (cancelled) return;
        setProject(p); setError("");
        if (p.status === "planned") { setWarnings(p.settings.planning_warnings ?? []); setBusy(null); setStep(1); return; }
        if (p.status === "ready" || p.status === "failed") { setBusy(null); setStep(p.plan ? 3 : 0); return; }
      } catch { if (!cancelled) setError("Mất kết nối trạng thái; hệ thống sẽ thử lại."); }
      if (!cancelled) timer = setTimeout(poll, 2500);
    };
    timer = setTimeout(poll, 1000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [projectId, projectStatus]);

  const ensureProject = useCallback(async () => {
    if (project) return project;
    const created = await studioService.createProject({
      course_id: courseId, kind, title: title || "Bài giảng chưa đặt tên",
      settings: { theme, slide_count: slideCount, aspect_ratio: aspectRatio },
    });
    const url = new URL(window.location.href); url.searchParams.set("project", created.id);
    window.history.replaceState(null, "", url);
    setProject(created);
    return created;
  }, [project, courseId, kind, title, theme, slideCount, aspectRatio]);

  const addSources = async () => {
    setAddingSource(true); setCollectError(""); setError("");
    try {
      const proj = await ensureProject();
      if (scope.hasSelection) {
        await studioService.addContext(proj.id, { type: "curriculum", title: "Nội dung khóa học", ...scope.payload });
      }
      if (pasteText.trim()) {
        await studioService.addContext(proj.id, { type: "text", title: "Văn bản dán", text: pasteText.trim() });
      }
      scope.setSelection({ whole_course: false, section_ids: [], content_ids: [] }); setPasteText("");
      setProject(await studioService.getProject(proj.id));
    } catch (err: any) {
      setCollectError(err.message ?? "Không thêm được nguồn.");
    } finally {
      setAddingSource(false);
    }
  };

  const doPlan = async () => {
    setBusy("plan"); setError("");
    try {
      const proj = await ensureProject();
      const res = await studioService.generatePlan(proj.id, slideCount);
      setProject(res.project); setWarnings(res.warnings ?? []);
      setStep(res.project.status === "planning" ? 2 : 1);
    } catch (err: any) { setError(err.message); setHistoryRefresh(n => n + 1); } finally { setBusy(null); }
  };

  const savePlanEdits = async () => {
    if (!project?.plan) return;
    setBusy("savePlan");
    try {
      const res = await studioService.updatePlan(project.id, project.plan);
      setProject(res.project);
    } catch (err: any) { setError(err.message); } finally { setBusy(null); }
  };

  const startGenerate = async () => {
    setBusy("generate"); setError("");
    try {
      // Persist the teacher's latest edits before enqueueing the immutable job.
      await studioService.updatePlan(project!.id, project!.plan!);
      await studioService.startGenerate(project!.id);
      setProject(await studioService.getProject(project!.id));
      setStep(2); setBusy(null);
    } catch (err: any) { setError(err.message); setBusy(null); setHistoryRefresh(n => n + 1); }
  };

  const saveSectionEdit = async () => {
    if (!project || editIdx === null || !dirtyDraft) return;
    setBusy(`sec-${editIdx}`);
    try {
      const res = await studioService.updateSection(project.id, editIdx, dirtyDraft);
      setProject(res.project);
      setEditIdx(null); setDirtyDraft(null); setStep(1);
    } catch (err: any) { setError(err.message); } finally { setBusy(null); }
  };

  const publish = async (asType: "DOCUMENT" | "TEXT" | "VIDEO") => {
    if (!project || !sectionId) return;
    setPublishing(true); setError("");
    try {
      if (asType === "VIDEO" && !youtubeUploadId) throw new Error("Đăng video lên kênh chung và chờ YouTube xử lý xong trước khi gắn vào bài học.");
      const result = await studioService.publish(project.id, sectionId, asType === "VIDEO" ? youtubeUploadId : undefined);
      if (result.content?.id) router.push(`/lms/teacher/courses/${courseId}/content`);
    } catch (err: any) {
      setError(err?.message ?? "Đăng tải thất bại.");
    } finally {
      setPublishing(false);
    }
  };

  const plan = project?.plan;
  const artifacts = (project?.artifacts ?? []).filter(a => !a.expires_at || Date.parse(a.expires_at) > clock);

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-md">
          <Wand2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Trạm sáng tác bài giảng</h2>
          <p className="text-xs text-slate-500">Nguồn → Mạch giảng → Slide PDF / Markdown / Video → Duyệt & đăng tải.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 p-4 space-y-3 dark:border-slate-700">
        <p className="text-sm font-semibold">Dự án đã lưu</p>
        <p className="text-xs text-slate-500">Job đã nhận tiếp tục chạy khi bạn đóng tab. Mở lại dự án tại đây để xem trạng thái.</p>
        <div className="flex flex-wrap gap-2 items-center">
          <select aria-label="Mở dự án đã lưu" value={project?.id ?? ""} disabled={restoring || !!busy}
            onChange={e => { if (e.target.value) void openProject(e.target.value); }}
            className="min-w-0 max-w-full rounded-lg border p-2 text-sm dark:bg-slate-900">
            <option value="">Chọn dự án</option>
            {project && !recentProjects.some(p => p.id === project.id) && <option value={project.id}>{project.title}</option>}
            {recentProjects.map(p => <option key={p.id} value={p.id}>{p.title} · {p.id === project?.id ? project.status : p.status}</option>)}
          </select>
          <button type="button" disabled={restoring || !!busy} onClick={() => setHistoryRefresh(n => n + 1)} className="text-sm underline">Tải lại</button>
          <button type="button" disabled={restoring || !!busy} onClick={() => {
            setProject(null); setStep(0); setTitle(""); setError(""); setHistoryError(""); setWarnings([]); setEditIdx(null); setDirtyDraft(null);
            const url = new URL(window.location.href); url.searchParams.delete("project"); window.history.replaceState(null, "", url);
          }} className="text-sm underline">Dự án mới</button>
        </div>
        {restoring && <p role="status" className="text-xs">Đang khôi phục dự án…</p>}
        {historyError && <p role="alert" className="text-xs text-red-600">{historyError}</p>}
      </div>

      <fieldset disabled={restoring || !!historyError || projectStatus === "planning" || projectStatus === "generating"} className="min-w-0 space-y-6">
      {/* Stepper */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => i <= step && setStep(i)}
            disabled={i > step}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer",
              i === step ? "bg-blue-600 text-white shadow-sm" :
              i < step ? "bg-blue-50 dark:bg-cyan-950/30 text-blue-600 dark:text-cyan-400" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
            )}
          >
            <span className="w-4 h-4 grid place-items-center rounded-full border current">{i + 1}</span>{s}
            {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 opacity-40 ml-0.5" />}
          </button>
        ))}
      </div>

      {/* STEP 0 - COLLECT */}
      {step === 0 && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0F1E35] p-5 space-y-4">
            <h3 className="font-bold text-sm flex items-center gap-2"><Layers className="w-4 h-4 text-violet-500" /> Thông tin chung</h3>
            <input disabled={!!project} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề bài giảng"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-sm outline-none focus:ring-2 focus:ring-blue-500/20" />
            <div className="grid sm:grid-cols-3 gap-2">
              {([
                { v: "slides", label: "Slide PDF từ HTML", icon: Presentation },
                { v: "document", label: "Tài liệu học tập", icon: BookOpen },
                { v: "report", label: "Báo cáo Markdown", icon: FileText },
                { v: "video", label: "Video giải thích", icon: Video },
              ] as const).map((k) => (
                <button key={k.v} disabled={!!project} onClick={() => setKind(k.v)}
                  className={cn("p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                    kind === k.v ? "border-blue-500 bg-blue-50/60 dark:bg-cyan-950/30 dark:border-cyan-500/50" : "hover:border-blue-300")}>
                  <k.icon className="w-5 h-5 mb-1.5 text-blue-600 dark:text-cyan-400" />
                  <p className="text-xs font-bold">{k.label}</p>
                </button>
              ))}
            </div>
            {kind === "video" && <label className="block space-y-2 text-sm"><span>Tỷ lệ khung hình</span><select disabled={!!project} value={aspectRatio} onChange={e => setAspectRatio(e.target.value as "16:9" | "9:16")} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0D192E]"><option value="16:9">16:9 · YouTube / bài giảng</option><option value="9:16">9:16 · Shorts / TikTok (bố cục riêng)</option></select></label>}
            {project && <p className="text-xs text-slate-500 dark:text-slate-400">Cấu hình đã lưu cho dự án này. <button className="text-blue-600 dark:text-cyan-400 active:scale-95" onClick={() => { setProject(null); setStep(0); window.history.replaceState(null, "", window.location.pathname); }}>Tạo dự án khác</button></p>}
            {(kind === "slides" || kind === "report" || kind === "video") && (
              <>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Theme</label>
                  <select aria-label="Theme slide" disabled={!!project} value={theme} onChange={e => setTheme(e.target.value)} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0D192E]">
                    {THEMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{kind === "report" ? "Số phần" : "Số mục"}</label>
                  <input disabled={!!project} type="number" min={4} max={20} value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))}
                    className="w-20 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-sm" />
                </div>
              </>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0F1E35] p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-500" /> Nguồn tư liệu</h3>
            <LearningScopePicker sections={scope.sections} value={scope.selection} onChange={scope.setSelection}
              loading={scope.loading} error={scope.error} onRetry={scope.retry} disabled={addingSource} />
            <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} rows={3}
              placeholder="Hoặc dán thêm nội dung/giáo trình..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-xs resize-none" />
            <button onClick={addSources} disabled={addingSource || (!scope.hasSelection && !pasteText.trim())}
              className="w-full h-10 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-cyan-600 dark:hover:bg-cyan-700 text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-all cursor-pointer">
              {addingSource ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Thêm nguồn tư liệu {project ? `(${(project.context_pack ?? []).length})` : ""}
            </button>
            {collectError && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{collectError}</p>}
          </div>

          <div className="lg:col-span-2 flex justify-end">
            <NextBtn
              disabled={busy === "plan" || !project || (project.context_pack ?? []).length === 0}
              onClick={() => {
                if (!project?.plan) {
                  doPlan();
                } else {
                  setStep(1);
                }
              }}
            >
              {busy === "plan" ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Chuyển sang lập kế hoạch
            </NextBtn>
          </div>
        </div>
      )}

      {/* STEP 1 - PLAN */}
      {step === 1 && (
        <div className="space-y-4">
          {project?.settings?.context_metrics && (
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1">Nguồn: ~{project.settings.context_metrics.raw_estimated_tokens} tokens</span>
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-1">Đã dùng: ~{project.settings.context_metrics.used_estimated_tokens}/{project.settings.context_metrics.input_token_budget}</span>
              {project.settings.context_metrics.hierarchical_reduction && <span className="rounded-full bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 px-2.5 py-1">Evidence map-reduce · giữ đủ nguồn</span>}
            </div>
          )}
          {warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-700 dark:text-amber-300 font-medium">
              {warnings.join(" · ")}
            </div>
          )}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{plan?.sections?.length ?? 0} mục · chỉnh sửa trực tiếp bên dưới rồi bấm Lưu.</p>
            <div className="flex items-center gap-2">
              <button onClick={doPlan} disabled={busy === "plan"}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#12223a] text-xs font-semibold cursor-pointer">
                {busy === "plan" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Tạo lại kế hoạch
              </button>
              <button onClick={savePlanEdits} disabled={busy === "savePlan"}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer">
                {busy === "savePlan" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Lưu kế hoạch
              </button>
            </div>
          </div>
          {plan?.narrative?.learner_goal && <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm dark:border-blue-500/20 dark:bg-blue-950/20"><p>{plan.narrative.learner_goal}</p><p className="mt-2 text-slate-600 dark:text-slate-300">Hiểu lầm cần gỡ: {plan.narrative.misconception}</p><p className="mt-2">{plan.narrative.concept_dependencies.join(" → ")}</p></div>}
          <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
            {plan?.sections?.map((sec, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0F1E35] p-4 space-y-2">
                <input value={sec.title} onChange={(e) => mutateSection(i, "title", e.target.value)}
                  className="w-full text-sm font-bold bg-transparent outline-none text-slate-900 dark:text-white" />
                <textarea value={(sec.slide_bullets ?? sec.key_points ?? []).join("\n")} rows={3}
                  onChange={(e) => mutateSection(i, "slide_bullets", e.target.value.split("\n").filter(Boolean))}
                  placeholder="Gạch đầu dòng hiển thị trên slide (mỗi dòng 1 ý)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-xs resize-y" />
                <div className="grid gap-2 md:grid-cols-[150px_1fr]">
                  <select value={sec.visual_type ?? "auto"} onChange={(e) => mutateSection(i, "visual_type", e.target.value)}
                    className="px-3 py-2 rounded-lg border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/20 text-xs font-semibold">
                    <option value="auto">✨ Sơ đồ tự động</option>
                    <option value="flow">→ Quy trình</option>
                    <option value="cycle">↻ Chu trình</option>
                    <option value="comparison">⇄ So sánh</option>
                    <option value="hierarchy">⌘ Phân cấp</option>
                    <option value="timeline">•• Dòng thời gian</option>
                    {["matrix_dot_product", "matrix_tiling", "reduction_tree", "broadcast_tree", "resource_timeline", "queue", "network_topology", "process_grid", "memory_hierarchy", "data_path", "algorithm_tree", "pipeline", "code_execution", "architecture", "collective_communication"].map(v => <option key={v} value={v}>{v.replaceAll("_", " ")}</option>)}
                  </select>
                  <input value={(sec.visual_spec?.nodes?.length ? sec.visual_spec.nodes.map(n => n.label) : sec.visual_labels ?? []).join(" → ")}
                    onChange={(e) => mutateSection(i, "visual_labels", e.target.value.split(/\s*(?:→|\||;)\s*/).filter(Boolean).slice(0, 6))}
                    placeholder="Các nhãn trong hình, ngăn bằng → (2–6 nhãn)"
                    className="px-3 py-2 rounded-lg border border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/10 text-xs" />
                </div>
                {sec.learning_goal && <input aria-label="Điều người học cần hiểu" value={sec.learning_goal} onChange={e => mutateSection(i, "learning_goal", e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0D192E]" />}
                <input aria-label="Công thức trong sơ đồ" placeholder="Công thức (Unicode)" value={sec.visual_spec?.equation ?? ""} onChange={e => mutateSection(i, "visual_spec", { ...sec.visual_spec, equation: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0D192E]" />
                {sec.visual_type === "code_execution" && <textarea aria-label="Code minh họa" value={sec.visual_spec?.code ?? ""} onChange={e => mutateSection(i, "visual_spec", { ...sec.visual_spec, code: e.target.value })} rows={6} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-[#0D192E]" />}
                <input value={sec.visual_suggestion ?? ""} onChange={(e) => mutateSection(i, "visual_suggestion", e.target.value)}
                  placeholder="Chú thích hình minh họa"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-xs" />
                <input value={sec.alt_text ?? ""} onChange={(e) => mutateSection(i, "alt_text", e.target.value)}
                  placeholder="Alt text để hình dễ tiếp cận"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-xs" />
                <details className="text-xs rounded-lg border border-dashed border-violet-200 dark:border-violet-800 p-2">
                  <summary className="cursor-pointer text-violet-700 dark:text-violet-300 font-semibold">Gợi ý ảnh tùy chọn (không chặn việc tạo slide)</summary>
                  <textarea value={sec.illustration_prompt ?? ""} rows={2}
                    onChange={(e) => mutateSection(i, "illustration_prompt", e.target.value)}
                    placeholder="Prompt để dùng với image generator khi có; để trống nếu sơ đồ là đủ."
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-violet-200 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/10 resize-y" />
                </details>
                <details className="text-xs">
                  <summary className="cursor-pointer text-blue-600 dark:text-cyan-400 font-semibold">Kịch bản thuyết trình</summary>
                  <textarea value={sec.narration} rows={4}
                    onChange={(e) => mutateSection(i, "narration", e.target.value)}
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] resize-y" />
                </details>
              </div>
            ))}
          </div>
          <StepperNav onBack={() => setStep(0)} onNext={startGenerate} nextLabel={busy === "generate" ? undefined : "Tạo PDF / Markdown / MP4"} busy={busy === "generate"} />
        </div>
      )}

      {/* STEP 2 - GENERATING */}
      {step === 2 && (
        <div className="py-16 flex flex-col items-center gap-4 text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {project?.status === "failed" ? "Tạo thất bại" : "Đang dựng nội dung..."}
          </p>
          <p className="text-xs text-slate-400 max-w-sm">
            {project?.status === "failed"
              ? project.error_detail
              : project?.status === "planning" ? "Đang phân tích nguồn và viết từng scene theo ngân sách token." : "Worker đang dựng nội dung. Video cần tạo giọng, đo audio, kiểm tra bố cục rồi render MP4; có thể mất nhiều phút. Bạn có thể đóng tab và mở lại từ danh sách dự án đã lưu."}
          </p>
          {project?.status === "failed" && (
            <button onClick={startGenerate} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">Thử lại</button>
          )}
        </div>
      )}

      {/* STEP 3 - REVIEW & PUBLISH */}
      {step === 3 && (
        <div className="space-y-5">
          {project?.status === "ready" ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {artifacts.map((a, i) => (
                  <a key={i} href={`${a.url}${a.url.includes("?") ? "&" : "?"}download=1`} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer">
                    {a.type === "pdf" ? <Presentation className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                    Tải {a.type.toUpperCase()}
                  </a>
                ))}
                <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Sẵn sàng đăng tải
                </span>
              </div>

              {artifacts.find(a => a.type === "pdf") && <iframe title="Xem slide PDF" src={artifacts.find(a => a.type === "pdf")!.url} className="h-[65vh] w-full rounded-2xl border border-slate-200 dark:border-slate-700" />}
              {artifacts.find(a => a.type === "mp4") && <video aria-label="Xem video đã dựng" controls preload="metadata" src={artifacts.find(a => a.type === "mp4")!.url} className="max-h-[70vh] w-full rounded-2xl" />}
              {project.kind === "video" && <StudioVideoDelivery key={project.id} project={project} onReady={setYoutubeUploadId} />}
              {/* Inline section review */}
              <div className="space-y-3">
                {plan?.sections.map((sec, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0F1E35] p-4">
                    {editIdx === i ? (
                      <div className="space-y-2">
                        <AIRevisionPanel
                          kind="slide_section"
                          label="AI chỉnh sửa mục slide"
                          source={{
                            title: dirtyDraft!.title, key_points: dirtyDraft!.key_points,
                            slide_bullets: dirtyDraft!.slide_bullets, narration: dirtyDraft!.narration,
                            visual_suggestion: sec.visual_suggestion ?? "", visual_type: sec.visual_type ?? "auto",
                            visual_labels: sec.visual_labels ?? [],
                          }}
                          onApply={(proposal) => setDirtyDraft({
                            title: String(proposal.title ?? dirtyDraft!.title),
                            key_points: Array.isArray(proposal.key_points) ? proposal.key_points.map(String) : dirtyDraft!.key_points,
                            slide_bullets: Array.isArray(proposal.slide_bullets) ? proposal.slide_bullets.map(String) : dirtyDraft!.slide_bullets,
                            narration: String(proposal.narration ?? dirtyDraft!.narration),
                          })}
                        />
                        <input value={dirtyDraft!.title} onChange={(e) => setDirtyDraft({ ...dirtyDraft!, title: e.target.value })}
                          className="w-full text-sm font-bold bg-transparent outline-none border-b border-blue-300 pb-1 text-slate-900 dark:text-white" />
                        <textarea value={(dirtyDraft!.slide_bullets ?? []).join("\n")} rows={3}
                          onChange={(e) => setDirtyDraft({ ...dirtyDraft!, slide_bullets: e.target.value.split("\n").filter(Boolean) })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D192E] text-xs" />
                        <div className="flex gap-2">
                          <button onClick={saveSectionEdit} disabled={busy === `sec-${i}`}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                            {busy === `sec-${i}` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Lưu
                          </button>
                          <button onClick={() => { setEditIdx(null); setDirtyDraft(null); }}
                            className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer">Hủy</button>
                        </div>
                      </div>
                    ) : (
                      <div className="group">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{i + 1}. {sec.title}</h4>
                          <button onClick={() => { setEditIdx(i); setDirtyDraft({ title: sec.title, key_points: sec.key_points ?? [], slide_bullets: sec.slide_bullets ?? sec.key_points ?? [], narration: sec.narration ?? "" }); }}
                            className="opacity-0 group-hover:opacity-100 text-xs text-blue-600 dark:text-cyan-400 font-semibold flex items-center gap-1 cursor-pointer transition-opacity">
                            <RefreshCw className="w-3 h-3" /> Sửa mục này
                          </button>
                        </div>
                        <div className="mt-2 inline-flex rounded-full bg-violet-50 px-2 py-1 text-[10px] font-bold uppercase text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                          Visual: {sec.visual_type ?? "auto"} · {(sec.visual_labels ?? []).length} nhãn
                        </div>
                        {sec.illustration_prompt && (
                          <p className="mt-2 text-[11px] text-violet-600 dark:text-violet-300">Gợi ý ảnh (chưa tạo): {sec.illustration_prompt}</p>
                        )}
                        {(sec.source_refs ?? []).length > 0 && (
                          <p className="mt-1 text-[10px] font-mono text-slate-400">Nguồn: {sec.source_refs.join(", ")}</p>
                        )}
                        {(sec.slide_bullets ?? []).length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {sec.slide_bullets.map((b, bi) => (
                              <li key={bi} className="text-xs text-slate-600 dark:text-slate-300 flex gap-1.5">
                                <span className="text-blue-500">▸</span>{b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {artifacts.some((a) => a.type === "markdown") && (
                  <details className="rounded-2xl border border-slate-200 dark:border-blue-500/15 bg-white dark:bg-[#0F1E35] p-4">
                    <summary className="text-xs font-bold text-slate-500 cursor-pointer flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> Xem bản tài liệu đầy đủ (Markdown)</summary>
                    <div className="mt-3 min-w-0">
                      <MarkdownRenderer content={artifacts.find((a) => a.type === "markdown")?.inline ?? ""} />
                    </div>
                  </details>
                )}
              </div>

              {/* Publish */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/15 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <Rocket className="w-5 h-5 text-emerald-600 shrink-0" />
                <select value={sectionId ?? ""} onChange={(e) => setSectionId(Number(e.target.value))}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D192E] text-sm">
                  <option value="">{sections.length ? "Chọn chương để đăng tải" : "Chưa có chương"}</option>
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
                <div className="flex gap-2">
                  {artifacts.some((a) => a.type === "pdf") && (
                    <PubBtn onClick={() => publish("DOCUMENT")} busy={publishing}>Đăng file Slide</PubBtn>
                  )}
                  {project.kind === "video" && youtubeUploadId && <PubBtn onClick={() => publish("VIDEO")} busy={publishing}>Gắn video YouTube vào khóa học</PubBtn>}
                  {artifacts.some((a) => a.type === "markdown") && (
                    <PubBtn onClick={() => publish("TEXT")} busy={publishing}>Đăng tài liệu</PubBtn>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div role="alert" className="space-y-3 py-12 text-center text-sm text-slate-500 dark:text-slate-400"><p>{project?.error_detail || "Nội dung chưa sẵn sàng."}</p><button className="text-blue-600 dark:text-cyan-400 active:scale-95" onClick={() => setStep(project?.plan ? 1 : 0)}>Sửa và thử lại</button></div>
          )}
          <button onClick={() => setStep(1)} className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer">← Sửa kế hoạch & tạo lại</button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />{error}
        </div>
      )}
      </fieldset>
    </div>
  );

  // ── helpers ────────────────────────────────────────────────────────────


  function mutateSection(i: number, field: string, value: any) {
    if (!project?.plan) return;
    const sections = [...project.plan.sections];
    const current = sections[i];
    if (field === "visual_labels" && Array.isArray(value) && current.visual_spec?.nodes?.length) {
      const labels: string[] = value.map(String);
      const nodes = labels.map((label, index) => ({ id: `node_${index}`, label, role: current.visual_spec.nodes[index]?.role ?? "input" as const }));
      const idMap = new Map(current.visual_spec.nodes.slice(0, labels.length).map((node, index) => [node.id, `node_${index}`]));
      const edges = current.visual_spec.edges.flatMap(edge => {
        const source = idMap.get(edge.source), target = idMap.get(edge.target);
        return source && target ? [{ ...edge, source, target }] : [];
      });
      sections[i] = { ...current, visual_labels: labels, visual_spec: { ...current.visual_spec, nodes, edges } };
    } else sections[i] = { ...current, [field]: value } as StudioSection;
    setProject({ ...project, plan: { ...project.plan, sections } });
  }

  function NextBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
    return (
      <button onClick={onClick} disabled={disabled}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-40 active:scale-95 transition-all cursor-pointer">
        {children}<ChevronRight className="w-3.5 h-3.5" />
      </button>
    );
  }

  function StepperNav({ onBack, onNext, nextLabel, busy }: { onBack: () => void; onNext: () => void; nextLabel?: string; busy?: boolean }) {
    return (
      <div className="flex justify-between">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer">
          <ChevronLeft className="w-3.5 h-3.5" /> Quay lại thu thập
        </button>
        <NextBtn onClick={onNext} disabled={busy}>
          {busy ? <>Đang lên kế hoạch… <Loader2 className="w-3.5 h-3.5 animate-spin" /></> : (nextLabel ?? "Tiếp tục")}
        </NextBtn>
      </div>
    );
  }

  function PubBtn({ children, onClick, busy }: { children: React.ReactNode; onClick: () => void; busy: boolean }) {
    return (
      <button onClick={onClick} disabled={busy || !sectionId}
        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 active:scale-95 transition-all cursor-pointer">
        {children}
      </button>
    );
  }
}
