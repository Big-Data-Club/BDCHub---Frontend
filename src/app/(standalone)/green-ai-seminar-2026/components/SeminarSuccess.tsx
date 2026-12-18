import React from "react";
import Link from "@/lib/tenant/Link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderOpen,
  MailCheck,
  RotateCcw,
} from "lucide-react";
import { SeminarCopy } from "../translations";
import { MATERIALS_DRIVE_URL } from "../types";

export interface SeminarSuccessProps {
  copy: SeminarCopy;
  fullName: string;
  email: string;
  trackLabel: string;
  emailQueued: boolean;
  alreadySubmitted?: boolean;
  onReset: () => void;
}

export function SeminarSuccess({
  copy,
  fullName,
  email,
  trackLabel,
  emailQueued,
  alreadySubmitted = false,
  onReset,
}: SeminarSuccessProps) {
  return (
    <div className="py-4 sm:py-6 text-center space-y-6">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#166534]/30 dark:border-emerald-400/40 bg-[#d6f5e3] dark:bg-emerald-900/50 text-[#14532d] dark:text-emerald-300">
        {alreadySubmitted ? (
          <Clock className="h-8 w-8" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        )}
      </div>

      <div className="space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d6f5e3] dark:bg-emerald-900/60 px-3.5 py-1 text-xs font-bold text-[#14532d] dark:text-emerald-200">
          <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{alreadySubmitted ? copy.alreadyTag : copy.successTag}</span>
        </span>

        <h2 className="text-2xl sm:text-3xl font-black text-[#14532d] dark:text-emerald-200 tracking-tight">
          {alreadySubmitted ? copy.alreadyTitle : copy.successTitle}
        </h2>

        {fullName && (
          <p className="text-sm font-bold text-slate-800 dark:text-emerald-100">
            {fullName}
          </p>
        )}
      </div>

      {!alreadySubmitted && (email || trackLabel) && (
        <div className="mx-auto max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-left rounded-2xl border border-emerald-800/15 dark:border-emerald-500/20 bg-[#f7fcf8] dark:bg-[#07180f] p-4">
          {email && (
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/75">
                {copy.successEmailLabel}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white truncate">
                {email}
              </p>
            </div>
          )}
          {trackLabel && (
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300/75">
                {copy.successTrackLabel}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#14532d] dark:text-emerald-300">
                {trackLabel}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mx-auto max-w-xl space-y-3 text-left rounded-2xl border border-emerald-800/15 dark:border-emerald-500/20 bg-white dark:bg-[#081a11] p-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {alreadySubmitted ? (
          <p>{copy.alreadyDesc}</p>
        ) : (
          <>
            <p>{copy.successParagraph1}</p>
            <p>{copy.successParagraph2}</p>
            <p className="rounded-xl border border-amber-400/35 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              {emailQueued
                ? copy.successEmailSentNote
                : copy.successEmailFallbackNote}
            </p>
          </>
        )}
      </div>

      {/* Google Drive Pre-task & Program Materials Card */}
      <div className="mx-auto max-w-xl rounded-2xl border border-[#2d7d4f]/35 dark:border-emerald-400/30 bg-[#eef9f1] dark:bg-emerald-950/40 p-5 text-left space-y-3">
        <p className="text-sm font-semibold text-slate-800 dark:text-emerald-50">
          {copy.successMaterialsPrompt}
        </p>
        <a
          href={MATERIALS_DRIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#166534] hover:bg-[#14532d] dark:bg-emerald-500 dark:hover:bg-emerald-400 px-5 py-3 text-sm font-bold text-white dark:text-emerald-950 active:scale-95 transition-all duration-200 shadow-xs"
        >
          <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.successMaterialsCta}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
        <p className="text-xs font-medium text-[#14532d] dark:text-emerald-300">
          {copy.successFooterNote}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-emerald-800/25 dark:border-emerald-500/30 bg-white dark:bg-[#081a11] hover:bg-emerald-50 dark:hover:bg-emerald-900/40 px-5 py-2.5 text-xs font-bold text-[#14532d] dark:text-emerald-200 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.btnRegisterAnother}</span>
        </button>

        <Link
          href="/"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#166534] hover:bg-[#14532d] dark:bg-emerald-600 dark:hover:bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white active:scale-95 transition-all duration-200"
        >
          <span>{copy.btnReturnHome}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
