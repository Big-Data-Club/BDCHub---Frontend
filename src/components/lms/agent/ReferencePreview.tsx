"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import type { AIReference } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useReferencePreview } from "@/hooks/lms/agent/useReferencePreview";
import { positiveSourceId, safeReferenceUrl, referenceTimeRange, formatReferenceTime } from "@/lib/agent-reference-location";

export function ReferencePreview({ reference, onClose, readOnly = false }: {
  reference: AIReference | null;
  onClose: () => void;
  readOnly?: boolean;
}) {
  const { status, location } = useReferencePreview(reference, readOnly);
  const time = referenceTimeRange(reference?.start_time_sec, reference?.end_time_sec);
  const href = readOnly ? undefined : location?.href || (reference?.source_type === "web" ? safeReferenceUrl(reference.url) : undefined);
  return (
    <Dialog open={!!reference} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-1rem)] max-w-2xl grid-cols-1 overflow-x-hidden overflow-y-auto border-slate-200 bg-white text-slate-900 dark:border-blue-500/20 dark:bg-[#0F1E35] dark:text-slate-100">
        <DialogHeader>
          <DialogTitle>{location?.lessonTitle || reference?.title || "Nguồn tham chiếu"}</DialogTitle>
          <DialogDescription>Đoạn trích được truy xuất trong lượt trả lời này.</DialogDescription>
        </DialogHeader>
        {status === "loading" ? (
          <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 aria-hidden className="h-4 w-4 animate-spin" />Đang kiểm tra nguồn…</p>
        ) : status === "unavailable" ? (
          <p role="status" className="text-sm text-slate-500 dark:text-slate-400">Không thể mở nguồn. Tài liệu có thể đã thay đổi, bạn không còn quyền truy cập hoặc kết nối đang gián đoạn.</p>
        ) : (
          <>
            {location && <p className="text-sm text-slate-500 dark:text-slate-400">{location.courseTitle} → {location.sectionTitle} → {location.lessonTitle}</p>}
            {positiveSourceId(reference?.page_number) && <p className="text-xs text-slate-500 dark:text-slate-400">Trang {reference?.page_number}</p>}
            {time && <p className="text-xs text-slate-500 dark:text-slate-400">Video · {formatReferenceTime(time.start)}{time.end !== undefined ? `–${formatReferenceTime(time.end)}` : ""}</p>}
            <MarkdownRenderer content={reference?.content || "Nguồn này chưa có đoạn trích."} variant="chat" className="min-w-0 break-words rounded-lg border-l-2 border-blue-500 bg-slate-50 p-4 dark:bg-[#0A1628]" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Đây là trích đoạn đã lưu, có thể được rút gọn. Mở tài liệu để đọc đầy đủ trong ngữ cảnh.</p>
            {href && <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline dark:text-cyan-400">{location ? time ? "Mở tại đoạn video" : "Mở bài học" : "Mở nguồn"}<ExternalLink aria-hidden className="h-4 w-4" /></a>}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
