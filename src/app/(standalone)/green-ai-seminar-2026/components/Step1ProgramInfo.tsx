import React from "react";
import {
  Check,
  CheckCircle2,
  Laptop,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SeminarCopy } from "../translations";
import { FieldError } from "./FormPrimitives";

export interface Step1ProgramInfoProps {
  copy: SeminarCopy;
  agreed: boolean;
  error?: string;
  onToggleAgree: () => void;
}

export function Step1ProgramInfo({
  copy,
  agreed,
  error,
  onToggleAgree,
}: Step1ProgramInfoProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-black text-[#14532d] dark:text-emerald-200 leading-tight">
          {copy.step1Heading}
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {copy.step1Lead}
        </p>
      </div>

      {/* Poster-inspired PROGRAM & BENEFIT grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* PROGRAM card */}
        <div className="lg:col-span-2 rounded-2xl border border-[#2d7d4f]/35 dark:border-emerald-500/25 bg-[#f7fcf8] dark:bg-[#07180f] p-5">
          <div className="mb-4 inline-block rounded-lg bg-[#d6f5e3] dark:bg-emerald-900/60 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#14532d] dark:text-emerald-200">
            {copy.programHeading}
          </div>

          <ol className="relative space-y-5 border-l-2 border-[#2d7d4f]/45 dark:border-emerald-500/35 pl-5 ml-1.5">
            {copy.schedule.map((item) => (
              <li key={item.date} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-[#166534] dark:border-emerald-400 bg-white dark:bg-[#07180f]"
                />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#166534] dark:text-emerald-300">
                  <span>{item.date}</span>
                  <span aria-hidden="true">|</span>
                  <span>{item.time}</span>
                </div>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-4 rounded-xl border border-emerald-800/15 dark:border-emerald-500/20 bg-white dark:bg-[#0a1e14] px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
            {copy.pairingNote}
          </p>
        </div>

        {/* BENEFIT card */}
        <div className="rounded-2xl border border-[#2d7d4f]/35 dark:border-emerald-500/25 bg-[#f7fcf8] dark:bg-[#07180f] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="mb-4 inline-block rounded-lg bg-[#d6f5e3] dark:bg-emerald-900/60 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#14532d] dark:text-emerald-200">
              {copy.benefitHeading}
            </div>
            <ul className="space-y-3">
              {copy.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-sm font-semibold text-slate-800 dark:text-emerald-50 leading-snug"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#166534] dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-500/30 dark:border-amber-400/25 bg-amber-50/80 dark:bg-amber-950/30 p-3.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-300">
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.workshopPolicyHeading}</span>
            </div>
            <p className="mt-1.5 text-xs text-amber-950/85 dark:text-amber-200/85 leading-relaxed">
              {copy.workshopPolicyDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Preparation & Data usage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-800/15 dark:border-emerald-500/20 bg-white dark:bg-[#07180f] p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#14532d] dark:text-emerald-200">
            <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3>{copy.prepareHeading}</h3>
          </div>
          <ul className="mt-3 space-y-2">
            {copy.prepareItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#166534] dark:bg-emerald-400"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-800/15 dark:border-emerald-500/20 bg-white dark:bg-[#07180f] p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#14532d] dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3>{copy.dataUsageHeading}</h3>
          </div>
          <p className="mt-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {copy.dataUsageDesc}
          </p>
        </div>
      </div>

      {/* Required Consent */}
      <div>
        <label
          className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-all duration-200 select-none ${
            agreed
              ? "border-[#166534] dark:border-emerald-400 bg-[#e9f9ee] dark:bg-emerald-900/35"
              : error
                ? "border-rose-500 dark:border-rose-400 bg-rose-50/70 dark:bg-rose-950/20"
                : "border-emerald-800/25 dark:border-emerald-500/25 bg-[#f7fcf8] dark:bg-[#07180f] hover:border-emerald-600/50 dark:hover:border-emerald-400/50"
          }`}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={onToggleAgree}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
              agreed
                ? "border-[#166534] bg-[#166534] text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
                : "border-emerald-700/50 dark:border-emerald-500/50 bg-white dark:bg-[#07180f]"
            }`}
          >
            {agreed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </span>
          <span className="min-w-0 flex-1 space-y-1">
            <span className="block text-xs font-black uppercase tracking-wider text-[#166534] dark:text-emerald-300">
              {copy.consentHeading} <span className="text-rose-600 dark:text-rose-400">*</span>
            </span>
            <span className="block text-sm font-semibold text-slate-900 dark:text-emerald-50 leading-relaxed">
              {copy.consentLabel}
            </span>
          </span>
        </label>
        <FieldError message={error} />
      </div>
    </div>
  );
}
