import React from "react";
import { CalendarDays, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { SeminarCopy } from "../translations";

export interface PosterBannerProps {
  copy: SeminarCopy;
}

export function PosterBanner({ copy }: PosterBannerProps) {
  return (
    <section
      aria-label={copy.posterTitle}
      className="relative overflow-hidden rounded-2xl border border-emerald-800/20 dark:border-emerald-500/25 bg-white dark:bg-[#0a1e14] p-6 sm:p-8 shadow-sm dark:shadow-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#d6f5e3]/70 dark:bg-emerald-500/10 blur-2xl"
      />
      <div className="relative flex flex-col items-center text-center">
        <span className="inline-block -rotate-2 rounded-xl bg-[#166534] dark:bg-emerald-500 px-5 py-1.5 text-sm sm:text-base font-black uppercase tracking-[0.16em] text-white dark:text-emerald-950 shadow-sm">
          {copy.posterBadge}
        </span>

        <h1 className="mt-3 text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#14532d] dark:text-emerald-300">
          {copy.posterTitle}
        </h1>

        <p className="mt-3 inline-block rounded-full border border-[#2d7d4f] dark:border-emerald-400/50 bg-[#f1faf4] dark:bg-emerald-950/60 px-4 py-1.5 text-xs sm:text-sm font-bold text-[#14532d] dark:text-emerald-200">
          {copy.posterSubtitle}
        </p>

        <div className="mt-5 grid w-full grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#2d7d4f]/40 dark:border-emerald-500/25 bg-[#f7fcf8] dark:bg-[#07180f] p-4 text-left">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d6f5e3] dark:bg-emerald-900/60 text-[#14532d] dark:text-emerald-300">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-wide text-[#14532d] dark:text-emerald-300">
                {copy.posterVenue}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>{copy.posterDate}</span>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:border-l sm:border-emerald-800/15 dark:sm:border-emerald-500/20 sm:pl-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d6f5e3] dark:bg-emerald-900/60 text-[#14532d] dark:text-emerald-300">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-wide text-[#14532d] dark:text-emerald-300">
                {copy.posterSpeakerName}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                {copy.posterSpeakerOrg}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.freeRegistration}</span>
        </div>
      </div>
    </section>
  );
}
