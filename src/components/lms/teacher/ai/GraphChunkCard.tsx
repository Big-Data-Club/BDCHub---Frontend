"use client";

import { CodeXml, ExternalLink } from "lucide-react";
import { Disclosure } from "@/components/lms/shared/Disclosure";
import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import {
  formatReferenceTime,
  referenceTimeRange,
} from "@/lib/agent-reference-location";
import type { ChunkItem } from "@/services/ai/aiService";
import type { AIReference } from "@/types";

export const CHUNK_MODALITIES: Record<string, string> = {
  video_transcript: "Transcript / audio",
  video_visual: "VLM · khung hình",
  document: "Văn bản / tài liệu",
};

export function chunkModality(chunk: ChunkItem): string {
  return (
    chunk.modality ||
    (chunk.source_type === "video"
      ? chunk.chunk_text.startsWith("[Visual evidence at ")
        ? "video_visual"
        : "video_transcript"
      : "document")
  );
}

export function GraphChunkCard({
  chunk,
  onPreview,
}: {
  chunk: ChunkItem;
  onPreview: (reference: AIReference) => void;
}) {
  const time = referenceTimeRange(chunk.start_time_sec, chunk.end_time_sec);
  return (
    <article
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      data-chunk-id={chunk.id}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Chunk #{chunk.chunk_index} · ID {chunk.id}
        </span>
        <span>{CHUNK_MODALITIES[chunkModality(chunk)]}</span>
        <button
          type="button"
          disabled={!chunk.content_id}
          aria-label={`Xem nguồn chunk ${chunk.id}`}
          onClick={() =>
            onPreview({
              title: `Nội dung #${chunk.content_id}`,
              content: chunk.chunk_text,
              relevance_score: 0,
              source_type: "material",
              media_type: chunk.source_type,
              content_id: chunk.content_id ?? undefined,
              node_id: chunk.node_id ?? undefined,
              page_number: chunk.page_number ?? undefined,
              start_time_sec: chunk.start_time_sec ?? undefined,
              end_time_sec: chunk.end_time_sec ?? undefined,
            })
          }
          className="ml-auto inline-flex items-center gap-1 text-blue-600 hover:underline disabled:opacity-40 dark:text-cyan-400"
        >
          Xem nguồn <ExternalLink size={14} />
        </button>
      </div>
      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        Nội dung #{chunk.content_id ?? "—"} ·{" "}
        {chunk.node_id ? `Node #${chunk.node_id}` : "Chưa gắn node"}
        {chunk.page_number != null && ` · Trang ${chunk.page_number}`}
        {time &&
          ` · ${formatReferenceTime(time.start)}${time.end !== undefined ? `–${formatReferenceTime(time.end)}` : ""}`}
      </p>
      <div className="min-w-0 overflow-x-auto break-words">
        <MarkdownRenderer content={chunk.chunk_text} />
      </div>
      <Disclosure title="Văn bản đã lưu" icon={CodeXml} className="mt-3 text-slate-600 dark:text-slate-400">
        <pre className="whitespace-pre-wrap break-words font-mono text-xs">
          {chunk.chunk_text}
        </pre>
      </Disclosure>
    </article>
  );
}
