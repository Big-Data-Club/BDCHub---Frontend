import React from "react";
import Link from "@/lib/tenant/Link";
import { Mail, ArrowUpRight } from "lucide-react";
import { SeminarCopy } from "../translations";

export interface SeminarFooterProps {
  copy: SeminarCopy;
}

const OTHER_PUBLIC_FORMS = [
  { href: "/hpc-summer-school", label: "HPC Summer School" },
  { href: "/big-data-day-2026/survey", label: "Big Data Day Survey" },
  { href: "/bdc-recruitment-2026", label: "BDC Recruitment" },
];

export function SeminarFooter({ copy }: SeminarFooterProps) {
  return (
    <footer className="mt-10 rounded-2xl bg-[#14532d] dark:bg-[#082415] border border-emerald-900/20 dark:border-emerald-500/20 px-6 py-6 text-white">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-extrabold tracking-wide text-emerald-100">
            {copy.freeRegistration}
          </p>
          <p className="text-xs text-emerald-200/85">
            HPCC × Big Data Club · HCMUT, VNU-HCM
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
            {copy.footerContactHeading}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-white">
            <a
              href="mailto:hpcc@hcmut.edu.vn"
              className="inline-flex items-center gap-1.5 hover:text-emerald-200 transition-colors"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>hpcc@hcmut.edu.vn</span>
            </a>
            <a
              href="mailto:bdc@hcmut.edu.vn"
              className="inline-flex items-center gap-1.5 hover:text-emerald-200 transition-colors"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>bdc@hcmut.edu.vn</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200/20 pt-4 text-xs text-emerald-100/85">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-emerald-200">
            {copy.footerOtherFormsLabel}:
          </span>
          {OTHER_PUBLIC_FORMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 hover:bg-white/20 transition-colors"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="font-semibold text-emerald-200 hover:text-white underline underline-offset-4"
        >
          {copy.btnReturnHome}
        </Link>
      </div>
    </footer>
  );
}
