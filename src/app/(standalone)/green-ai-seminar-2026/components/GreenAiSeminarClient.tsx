"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Send,
  X,
} from "lucide-react";
import { AmbientEffects } from "@/components/common/ambient/AmbientEffects";
import styles from "../greenAiSeminar.module.css";
import { SEMINAR_COPY } from "../translations";
import {
  INITIAL_FORM,
  Lang,
  SeminarErrors,
  SeminarFormData,
  validateSeminarStep,
} from "../types";

import { PosterBanner } from "./PosterBanner";
import { SeminarFooter } from "./SeminarFooter";
import { SeminarHeader } from "./SeminarHeader";
import { SeminarSuccess } from "./SeminarSuccess";
import { Step1ProgramInfo } from "./Step1ProgramInfo";
import { Step2Registration } from "./Step2Registration";
import { Step3Workshop } from "./Step3Workshop";

const LS_DRAFT_KEY = "green_ai_seminar_2026_draft";
const LS_DONE_KEY = "green_ai_seminar_2026_submitted";

function scrollToTopSmooth() {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function GreenAiSeminarClient() {
  const [lang, setLang] = useState<Lang>("vi");
  const copy = SEMINAR_COPY[lang];

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SeminarFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<SeminarErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [savedMeta, setSavedMeta] = useState<{
    name: string;
    email: string;
    track: string;
  }>({ name: "", email: "", track: "" });
  const [emailQueued, setEmailQueued] = useState(false);
  const [notice, setNotice] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const doneRaw = localStorage.getItem(LS_DONE_KEY);
      if (doneRaw) {
        const parsed = JSON.parse(doneRaw) as {
          name?: string;
          email?: string;
          track?: string;
        };
        setSavedMeta({
          name: parsed.name || "",
          email: parsed.email || "",
          track: parsed.track || "",
        });
        setAlreadySubmitted(true);
        return;
      }

      const draftRaw = localStorage.getItem(LS_DRAFT_KEY);
      if (draftRaw) {
        const parsed = JSON.parse(draftRaw) as Partial<SeminarFormData> & {
          _step?: number;
          _lang?: Lang;
        };
        const { _step, _lang, ...rest } = parsed;
        setForm((prev) => ({ ...prev, ...rest }));
        if (_lang === "vi" || _lang === "en") setLang(_lang);
        if (typeof _step === "number" && _step >= 1 && _step <= 3) {
          setStep(
            _step === 3 && rest.programTrack !== "seminar_and_workshop"
              ? 2
              : _step,
          );
        }
        setNotice({ type: "info", text: SEMINAR_COPY[_lang === "en" ? "en" : "vi"].draftRestored });
      }
    } catch {
      /* ignore localStorage errors */
    }
  }, []);

  useEffect(() => {
    if (submitted || alreadySubmitted) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(
          LS_DRAFT_KEY,
          JSON.stringify({ ...form, _step: step, _lang: lang }),
        );
      } catch {
        /* ignore quota errors */
      }
    }, 600);
    return () => {
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    };
  }, [form, step, lang, submitted, alreadySubmitted]);

  const handleFieldChange = useCallback(
    <K extends keyof SeminarFormData>(field: K, value: SeminarFormData[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === "vi" ? "en" : "vi"));
    setErrors({});
    setNotice(null);
  }, []);

  const isWorkshopTrack = form.programTrack === "seminar_and_workshop";
  const stepLabels = isWorkshopTrack ? copy.stepsThree : copy.stepsTwo;

  const selectedTrackDisplay = useMemo(() => {
    if (form.programTrack === "seminar_only") {
      return lang === "vi"
        ? "Seminar (22–23/12/2026)"
        : "Seminar (22–23 Dec 2026)";
    }
    if (form.programTrack === "seminar_and_workshop") {
      return lang === "vi"
        ? "Seminar & Workshop (22–25/12/2026)"
        : "Seminar & Workshop (22–25 Dec 2026)";
    }
    return "";
  }, [form.programTrack, lang]);

  const submitRegistration = useCallback(async () => {
    setSubmitting(true);
    setNotice(null);

    try {
      const viCopy = SEMINAR_COPY.vi;
      const roleLabel =
        form.role === "other"
          ? `Khác: ${form.roleOther.trim()}`
          : (viCopy.q3Options.find((o) => o.id === form.role)?.label ?? form.role);

      const trackLabelVi =
        viCopy.q6Options.find((o) => o.id === form.programTrack)?.label ??
        form.programTrack;
      const trackSummary =
        form.programTrack === "seminar_and_workshop"
          ? "Seminar & Workshop (22–25/12/2026)"
          : "Seminar (22–23/12/2026)";

      const scheduleFitVi =
        form.programTrack === "seminar_and_workshop"
          ? (viCopy.q10Options.find((o) => o.id === form.wsScheduleFit)?.label ?? "")
          : "";
      const readinessVi =
        form.programTrack === "seminar_and_workshop"
          ? (viCopy.q11Options.find((o) => o.id === form.wsReadiness)?.label ?? "")
          : "";

      const answers: Record<string, string> = {
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        role: roleLabel,
        affiliation: form.affiliation.trim(),
        seminar_topic_question: form.seminarTopicQuestion.trim(),
        program_selection: trackLabelVi,
        program_track: trackSummary,
        ws_problem_idea:
          form.programTrack === "seminar_and_workshop"
            ? form.wsProblemIdea.trim()
            : "",
        ws_prior_experience:
          form.programTrack === "seminar_and_workshop"
            ? form.wsPriorExperience.trim()
            : "",
        ws_expected_outcome:
          form.programTrack === "seminar_and_workshop"
            ? form.wsExpectedOutcome.trim()
            : "",
        ws_schedule_fit: scheduleFitVi,
        ws_readiness: readinessVi,
        ws_support_note:
          form.programTrack === "seminar_and_workshop"
            ? form.wsSupportNote.trim()
            : "",
        agree_info_use: form.agreeInfoUse ? "Đã đồng ý" : "Chưa đồng ý",
        form_language: lang,
      };

      const questions = [
        { id: "full_name", question: "Họ và tên" },
        { id: "email", question: "Email liên hệ" },
        { id: "role", question: "Vai trò hiện tại" },
        { id: "affiliation", question: "Trường / Đơn vị & Khoa / Ngành" },
        { id: "seminar_topic_question", question: "Chủ đề / Câu hỏi cho Seminar" },
        { id: "program_selection", question: "Phần chương trình đăng ký" },
        { id: "ws_problem_idea", question: "[Workshop] Bài toán / Ý tưởng quan tâm" },
        { id: "ws_prior_experience", question: "[Workshop] Kinh nghiệm Python / Colab / AI" },
        { id: "ws_expected_outcome", question: "[Workshop] Kỳ vọng áp dụng sau Workshop" },
        { id: "ws_schedule_fit", question: "[Workshop] Khả năng tham gia đầy đủ" },
        { id: "ws_readiness", question: "[Workshop] Chuẩn bị Laptop & Google Account" },
        { id: "ws_support_note", question: "[Workshop] Lưu ý hỗ trợ thêm" },
        { id: "agree_info_use", question: "Xác nhận đồng ý sử dụng thông tin" },
        { id: "form_language", question: "Ngôn ngữ điền form" },
      ];

      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formId: "green-ai-seminar-2026-registration",
          formTitle:
            "Fundamentals of Green AI & Optimizing LLMs for Edge Devices (22–25/12/2026)",
          sheetName: "Green_AI_Seminar_2026",
          formType: "registration",
          questions,
          answers,
          submittedAt: new Date().toISOString(),
          userAgent:
            typeof navigator !== "undefined" ? navigator.userAgent : "Unknown",
        }),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        confirmationEmailQueued?: boolean;
      };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || copy.submitError);
      }

      try {
        localStorage.setItem(
          LS_DONE_KEY,
          JSON.stringify({
            name: form.fullName.trim(),
            email: form.email.trim(),
            track: selectedTrackDisplay,
            submittedAt: new Date().toISOString(),
          }),
        );
        localStorage.removeItem(LS_DRAFT_KEY);
      } catch {
        /* ignore localStorage errors */
      }

      setEmailQueued(Boolean(payload.confirmationEmailQueued));
      setSubmitted(true);
      scrollToTopSmooth();
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : copy.submitError,
      });
    } finally {
      setSubmitting(false);
    }
  }, [copy.submitError, form, lang, selectedTrackDisplay]);

  const handlePrimaryAction = useCallback(async () => {
    const nextErrors = validateSeminarStep(step, form, copy);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setNotice({ type: "error", text: copy.validationBanner });
      return;
    }

    setErrors({});
    setNotice(null);

    if (step === 1) {
      setStep(2);
      scrollToTopSmooth();
      return;
    }

    if (step === 2) {
      if (form.programTrack === "seminar_and_workshop") {
        setStep(3);
        scrollToTopSmooth();
        return;
      }
      await submitRegistration();
      return;
    }

    await submitRegistration();
  }, [copy, form, step, submitRegistration]);

  const handleBack = useCallback(() => {
    setErrors({});
    setNotice(null);
    setStep((prev) => Math.max(1, prev - 1));
    scrollToTopSmooth();
  }, []);

  const handleStepSelect = useCallback(
    (targetStep: number) => {
      if (targetStep === step) return;
      if (targetStep < step) {
        setErrors({});
        setNotice(null);
        setStep(targetStep);
        scrollToTopSmooth();
        return;
      }

      for (let s = step; s < targetStep; s += 1) {
        const stepErrors = validateSeminarStep(s, form, copy);
        if (Object.keys(stepErrors).length > 0) {
          setErrors(stepErrors);
          setStep(s);
          setNotice({ type: "error", text: copy.validationBanner });
          return;
        }
      }

      setErrors({});
      setNotice(null);
      setStep(targetStep);
      scrollToTopSmooth();
    },
    [copy, form, step],
  );

  const handleReset = useCallback(() => {
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }
    try {
      localStorage.removeItem(LS_DONE_KEY);
      localStorage.removeItem(LS_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setForm(INITIAL_FORM);
    setErrors({});
    setNotice(null);
    setEmailQueued(false);
    setSubmitted(false);
    setAlreadySubmitted(false);
    setStep(1);
    scrollToTopSmooth();
  }, []);

  const primaryLabel =
    step === 1
      ? copy.btnContinue
      : step === 2 && isWorkshopTrack
        ? copy.btnContinueWorkshop
        : submitting
          ? copy.btnSubmitting
          : copy.btnSubmit;

  const isSubmitStep = step === 3 || (step === 2 && !isWorkshopTrack);

  return (
    <AmbientEffects
      lang={lang}
      className={`${styles.pageShell} relative z-10 min-h-screen bg-[#f4faf5] dark:bg-[#05110b] text-slate-900 dark:text-emerald-50 transition-colors duration-200`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_5%,rgba(22,101,52,0.08),transparent_45%),radial-gradient(ellipse_at_88%_90%,rgba(34,197,94,0.08),transparent_45%)] dark:bg-[radial-gradient(ellipse_at_15%_5%,rgba(16,185,129,0.14),transparent_45%),radial-gradient(ellipse_at_88%_90%,rgba(5,150,105,0.12),transparent_45%)]"
      />

      <SeminarHeader
        lang={lang}
        copy={copy}
        onToggleLang={handleToggleLang}
      />

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <PosterBanner copy={copy} />

        {/* Stepper */}
        {!submitted && !alreadySubmitted && (
          <nav
            aria-label="Form progress"
            className="mt-6 grid grid-cols-1 sm:grid-flow-col sm:auto-cols-fr gap-2.5"
          >
            {stepLabels.map((label, idx) => {
              const target = idx + 1;
              const isActive = step === target;
              const isDone = step > target;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => handleStepSelect(target)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                    isActive
                      ? "border-[#166534] dark:border-emerald-400 bg-[#166534] dark:bg-emerald-500 text-white dark:text-emerald-950 shadow-xs"
                      : isDone
                        ? "border-emerald-700/30 dark:border-emerald-400/35 bg-[#e9f9ee] dark:bg-emerald-950/60 text-[#14532d] dark:text-emerald-200"
                        : "border-emerald-900/15 dark:border-emerald-500/20 bg-white dark:bg-[#0a1e14] text-slate-600 dark:text-emerald-200/70 hover:border-emerald-700/40"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-emerald-950/20 dark:text-emerald-950"
                        : isDone
                          ? "bg-[#166534] text-white dark:bg-emerald-400 dark:text-emerald-950"
                          : "bg-emerald-100 text-[#14532d] dark:bg-emerald-900/60 dark:text-emerald-300"
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                    ) : (
                      target
                    )}
                  </span>
                  <span className="min-w-0 truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Notice / Error Banner */}
        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold ${
              notice.type === "error"
                ? "border-rose-400/50 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200"
                : "border-emerald-600/30 bg-[#e9f9ee] dark:bg-emerald-950/60 text-[#14532d] dark:text-emerald-200"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {notice.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Close"
              className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Main Card */}
        <main className="mt-5 rounded-2xl border border-emerald-800/20 dark:border-emerald-500/25 bg-white dark:bg-[#0a1e14] p-5 sm:p-8 shadow-sm dark:shadow-none">
          {submitted ? (
            <SeminarSuccess
              copy={copy}
              fullName={form.fullName}
              email={form.email}
              trackLabel={selectedTrackDisplay}
              emailQueued={emailQueued}
              onReset={handleReset}
            />
          ) : alreadySubmitted ? (
            <SeminarSuccess
              copy={copy}
              fullName={savedMeta.name}
              email={savedMeta.email}
              trackLabel={savedMeta.track}
              emailQueued={false}
              alreadySubmitted
              onReset={handleReset}
            />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handlePrimaryAction();
              }}
              noValidate
            >
              {step === 1 && (
                <Step1ProgramInfo
                  copy={copy}
                  agreed={form.agreeInfoUse}
                  error={errors.agreeInfoUse}
                  onToggleAgree={() =>
                    handleFieldChange("agreeInfoUse", !form.agreeInfoUse)
                  }
                />
              )}

              {step === 2 && (
                <Step2Registration
                  copy={copy}
                  form={form}
                  errors={errors}
                  onFieldChange={handleFieldChange}
                />
              )}

              {step === 3 && (
                <Step3Workshop
                  copy={copy}
                  form={form}
                  errors={errors}
                  onFieldChange={handleFieldChange}
                />
              )}

              {/* Navigation Actions */}
              <div className="mt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-emerald-900/10 dark:border-emerald-500/20 pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={submitting}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-emerald-800/20 dark:border-emerald-500/25 bg-[#f7fcf8] dark:bg-[#07180f] hover:bg-emerald-50 dark:hover:bg-emerald-900/40 px-5 py-2.5 text-sm font-bold text-[#14532d] dark:text-emerald-200 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.btnBack}</span>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#166534] hover:bg-[#14532d] dark:bg-emerald-500 dark:hover:bg-emerald-400 px-6 py-3 text-sm font-bold text-white dark:text-emerald-950 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span>{primaryLabel}</span>
                  {isSubmitStep ? (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          )}
        </main>

        <SeminarFooter copy={copy} />
      </div>
    </AmbientEffects>
  );
}
