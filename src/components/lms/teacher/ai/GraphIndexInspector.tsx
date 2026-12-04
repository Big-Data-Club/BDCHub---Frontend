"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import aiService, {
  type IndexInspection,
  type KnowledgeGraphNode,
} from "@/services/ai/aiService";
import { ReferencePreview } from "@/components/lms/agent/ReferencePreview";
import type { AIReference } from "@/types";
import { CHUNK_MODALITIES, GraphChunkCard } from "./GraphChunkCard";

interface Props {
  courseId?: number;
  nodes: KnowledgeGraphNode[];
  onFilter: (nodeIds: number[] | null) => void;
}

export function GraphIndexInspector({ courseId, nodes, onFilter }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(0);
  const [contentId, setContentId] = useState(0);
  const [modality, setModality] = useState("all");
  const [offset, setOffset] = useState(0);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<IndexInspection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<AIReference | null>(null);
  const cid = courseId || selectedCourse;
  const courses = useMemo(
    () =>
      [
        ...new Set(
          nodes
            .map((node) => node.course_id)
            .filter((id): id is number => !!id),
        ),
      ].sort((a, b) => a - b),
    [nodes],
  );
  const titles = useMemo(
    () =>
      new Map(
        nodes
          .filter((node) => node.source_content_id)
          .map((node) => [node.source_content_id, node.source_content_title]),
      ),
    [nodes],
  );

  useEffect(() => {
    setContentId(0);
    setOffset(0);
    setData(null);
    onFilter(null);
  }, [cid, onFilter]);

  useEffect(() => {
    if (!open || !cid) {
      onFilter(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    aiService
      .inspectCourseIndex(cid, {
        content_id: contentId || undefined,
        modality,
        offset,
        limit: 25,
      })
      .then((result) => {
        if (!active) return;
        setData(result);
        onFilter(
          contentId || modality !== "all" || !courseId ? result.node_ids : null,
        );
      })
      .catch(() => {
        if (active) {
          setData(null);
          setError(
            "Không đọc được index. Chỉ chủ khóa học hoặc admin có quyền giám sát; hãy kiểm tra quyền và kết nối.",
          );
          onFilter(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, cid, courseId, contentId, modality, offset, reload, onFilter]);

  const selectClass =
    "min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";
  return (
    <section className="shrink-0 border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen((value) => !value);
            if (open) onFilter(null);
          }}
          className="text-sm font-medium text-blue-600 dark:text-cyan-400"
        >
          {open ? "Đóng giám sát index" : "Giám sát index"}
        </button>
        {open && (
          <>
            {!courseId && (
              <>
                <input
                  type="number"
                  min={1}
                  list="graph-inspection-courses"
                  aria-label="Khóa học giám sát"
                  placeholder="ID khóa học"
                  value={selectedCourse || ""}
                  onChange={(event) =>
                    setSelectedCourse(Number(event.target.value) || 0)
                  }
                  className={`${selectClass} w-36`}
                />
                <datalist id="graph-inspection-courses">
                  {courses.map((id) => (
                    <option key={id} value={id}>
                      Khóa học #{id}
                    </option>
                  ))}
                </datalist>
              </>
            )}
            <select
              aria-label="Lọc nội dung đã index"
              value={contentId}
              disabled={loading}
              onChange={(event) => {
                setContentId(Number(event.target.value));
                setOffset(0);
              }}
              className={`${selectClass} max-w-72`}
            >
              <option value={0}>Tất cả nội dung đã index</option>
              {(data?.contents || []).map((item) => (
                <option key={item.content_id} value={item.content_id}>
                  {titles.get(item.content_id) ||
                    `Nội dung #${item.content_id}`}{" "}
                  · {item.chunks} chunks · {item.visual_chunks} VLM
                </option>
              ))}
            </select>
            <select
              aria-label="Lọc loại bằng chứng"
              value={modality}
              onChange={(event) => {
                setModality(event.target.value);
                setOffset(0);
              }}
              className={selectClass}
            >
              <option value="all">Tất cả loại bằng chứng</option>
              {Object.entries(CHUNK_MODALITIES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="Làm mới index"
              disabled={loading}
              onClick={() => setReload((value) => value + 1)}
              className="p-1 text-slate-500 dark:text-slate-400"
            >
              <RefreshCw size={15} />
            </button>
          </>
        )}
      </div>
      {open && (
        <div
          className="max-h-[36dvh] overflow-y-auto overscroll-contain px-3 pb-8"
          data-testid="index-inspector-scroll"
        >
          {!cid ? (
            <p className="text-xs text-slate-500">
              Chọn khóa học để xem index.
            </p>
          ) : loading ? (
            <p
              role="status"
              className="flex items-center gap-2 text-xs text-slate-500"
            >
              <Loader2 size={14} className="animate-spin" />
              Đang đọc index…
            </p>
          ) : error ? (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : (
            data && (
              <>
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                  {data.total} chunks khớp · {data.node_ids.length} nodes ·{" "}
                  {data.counts
                    .map(
                      (item) =>
                        `${CHUNK_MODALITIES[item.modality]}: ${item.chunks} (${item.unassigned} chưa gắn node)`,
                    )
                    .join(" · ")}
                </p>
                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                  Thống kê bản ghi ready trong PostgreSQL, không phải kiểm tra
                  sức khỏe vector. Khung hình VLM được lấy mẫu, có thể chưa gắn
                  node. YouTube có thể bổ sung khung hình khi tải được video.
                  Tài liệu cũ không phân biệt riêng OCR trong metadata.
                </p>
                {data.contents_truncated && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Chỉ hiển thị 1.000 nội dung đầu tiên trong bộ chọn.
                  </p>
                )}
                <div className="space-y-3">
                  {data.chunks.map((chunk) => (
                    <GraphChunkCard
                      key={chunk.id}
                      chunk={chunk}
                      onPreview={setPreview}
                    />
                  ))}
                </div>
                {!data.total && (
                  <p className="py-4 text-sm text-slate-500">
                    Không có chunk ready khớp bộ lọc. Nội dung chưa index hoặc
                    index thất bại không xuất hiện ở đây.
                  </p>
                )}
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    disabled={!offset}
                    onClick={() =>
                      setOffset((value) => Math.max(0, value - 25))
                    }
                  >
                    Trước
                  </button>
                  <span>
                    {data.total ? offset + 1 : 0}–
                    {Math.min(offset + 25, data.total)} / {data.total}
                  </span>
                  <button
                    type="button"
                    disabled={offset + 25 >= data.total}
                    onClick={() => setOffset((value) => value + 25)}
                  >
                    Tiếp
                  </button>
                </div>
              </>
            )
          )}
        </div>
      )}
      <ReferencePreview reference={preview} onClose={() => setPreview(null)} />
    </section>
  );
}
