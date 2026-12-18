import React from "react";
import { AlertCircle, Check } from "lucide-react";

export const seminarInputCls =
  "w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 " +
  "bg-[#f7fcf8] dark:bg-[#07180f] " +
  "border border-emerald-800/20 dark:border-emerald-500/25 " +
  "text-slate-900 dark:text-emerald-50 " +
  "placeholder:text-slate-400 dark:placeholder:text-emerald-200/40 " +
  "focus:bg-white dark:focus:bg-[#0a2115] " +
  "focus:border-[#166534] dark:focus:border-emerald-400 " +
  "focus:ring-2 focus:ring-emerald-600/20 dark:focus:ring-emerald-400/20";

  
export const seminarErrorInputCls =
  "border-rose-500 dark:border-rose-400 focus:border-rose-500 focus:ring-rose-500/20";

export function FieldLabel({
  htmlFor,
  label,
  required,
  optionalText,
  helper,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  optionalText?: string;
  helper?: string;
}) {
  return (
    <div className="mb-2 space-y-1">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-bold text-[#14532d] dark:text-emerald-200 leading-snug"
      >
        <span>{label}</span>
        {required && (
          <span className="ml-1 text-rose-600 dark:text-rose-400" aria-hidden="true">
            *
          </span>
        )}
        {optionalText && (
          <span className="ml-2 inline-block rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 align-middle">
            {optionalText}
          </span>
        )}
      </label>
      {helper && (
        <p className="text-xs text-slate-600 dark:text-slate-300/85 leading-relaxed">
          {helper}
        </p>
      )}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function OptionCard({
  name,
  checked,
  label,
  hint,
  badge,
  onSelect,
}: {
  name: string;
  checked: boolean;
  label: string;
  hint?: string;
  badge?: string;
  onSelect: () => void;
}) {
  return (
    <label
      className={`group flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all duration-200 ${
        checked
          ? "border-[#166534] dark:border-emerald-400 bg-[#e9f9ee] dark:bg-emerald-900/35 shadow-sm"
          : "border-emerald-800/15 dark:border-emerald-500/20 bg-[#f8fcf9] dark:bg-[#081a11] hover:border-emerald-600/45 dark:hover:border-emerald-400/45"
      }`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          checked
            ? "border-[#166534] bg-[#166534] text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950"
            : "border-emerald-700/40 dark:border-emerald-500/40 bg-white dark:bg-[#07180f]"
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900 dark:text-emerald-50 leading-snug">
            {label}
          </span>
          {badge && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                checked
                  ? "bg-[#166534] text-white dark:bg-emerald-400 dark:text-emerald-950"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              }`}
            >
              {badge}
            </span>
          )}
        </span>
        {hint && (
          <span className="block text-xs text-slate-600 dark:text-slate-300/80 leading-relaxed">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}
