import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Disclosure({ title, icon: Icon, children, className }: {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <details className={cn("group/disclosure min-w-0", className)}>
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 dark:hover:bg-blue-950/60 [&::-webkit-details-marker]:hidden">
        {Icon && <Icon aria-hidden className="size-4 shrink-0 text-blue-600 dark:text-cyan-400" />}
        <span className="min-w-0 flex-1">{title}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-slate-500 motion-safe:transition-transform group-open/disclosure:rotate-180 dark:text-slate-400" />
      </summary>
      <div className="px-2 pb-2 pt-1">{children}</div>
    </details>
  );
}
