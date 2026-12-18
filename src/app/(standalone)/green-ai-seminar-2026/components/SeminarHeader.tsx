"use client";

import React from "react";
import Image from "next/image";
import Link from "@/lib/tenant/Link";
import { Languages } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import hcmutLogo from "@/assets/hcmut.png";
import hpccLogo from "@/assets/hpcc-logo.png";
import bdcLogo from "@/assets/bdclogo.png";
import { Lang } from "../types";
import { SeminarCopy } from "../translations";

export interface SeminarHeaderProps {
  lang: Lang;
  copy: SeminarCopy;
  onToggleLang: () => void;
}

export function SeminarHeader({ lang, copy, onToggleLang }: SeminarHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 dark:border-emerald-500/15 bg-[#f4faf5]/92 dark:bg-[#05120b]/92 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 min-w-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-xl"
          aria-label="Big Data Club HCMUT"
        >
          <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-emerald-950/70 px-2.5 py-1.5 border border-emerald-800/15 dark:border-emerald-500/25 shadow-xs">
            <div className="relative h-6 w-6 shrink-0">
              <Image src={hcmutLogo} alt="HCMUT" fill sizes="24px" className="object-contain" />
            </div>
            <div className="relative h-6 w-14 shrink-0">
              <Image
                src={hpccLogo}
                alt="HPCC HCMUT"
                fill
                sizes="56px"
                className="object-contain dark:brightness-110"
              />
            </div>
            <div className="relative h-6 w-6 shrink-0">
              <Image src={bdcLogo} alt="Big Data Club" fill sizes="24px" className="object-contain" />
            </div>
          </div>
          <div className="hidden sm:block min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#14532d] dark:text-emerald-300 truncate">
              {copy.posterBadge} · {copy.posterTitle}
            </p>
            <p className="text-[11px] font-medium text-slate-600 dark:text-emerald-200/70 truncate">
              HPCC × Big Data Club · HCMUT
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-900/15 dark:border-emerald-500/25 bg-white dark:bg-[#0a1e14] p-1 shadow-xs shrink-0">
          <ThemeToggle
            size={15}
            className="!rounded-full !p-2 text-[#14532d] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 transition-colors"
          />
          <div className="h-4 w-px bg-emerald-900/15 dark:bg-emerald-500/20" />
          <button
            type="button"
            onClick={onToggleLang}
            title={copy.langHint}
            aria-label={copy.langHint}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#14532d] dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{lang === "vi" ? "EN" : "VI"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
