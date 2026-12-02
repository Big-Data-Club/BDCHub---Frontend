/** Source links are built from LMS-resolved IDs, never model-supplied URLs. */
export function positiveSourceId(value: unknown): number | undefined {
  const number = typeof value === "number" ? value : typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  return Number.isSafeInteger(number) && number > 0 ? number : undefined;
}

export function safeReferenceUrl(value?: string): string | undefined {
  try {
    const url = new URL(value || "");
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch { /* Missing or unsupported source URL. */ }
  return undefined;
}

export interface ReferenceTimeRange { start: number; end?: number }

function sourceSecond(value: unknown): number | undefined {
  const number = typeof value === "number" ? value : typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : NaN;
  return Number.isFinite(number) && number >= 0 && number <= Number.MAX_SAFE_INTEGER ? number : undefined;
}

export function referenceTimeRange(start: unknown, end?: unknown): ReferenceTimeRange | undefined {
  const first = sourceSecond(start);
  if (first === undefined) return undefined;
  const last = sourceSecond(end);
  return { start: first, ...(last !== undefined && last > first ? { end: last } : {}) };
}

export function formatReferenceTime(second: number): string {
  const whole = Math.floor(second);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = whole % 60;
  return `${hours ? `${hours}:` : ""}${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function referenceLessonUrl(courseId: number, contentId: number, page?: number, time?: ReferenceTimeRange): string | undefined {
  if (!positiveSourceId(courseId) || !positiveSourceId(contentId)) return undefined;
  const params = new URLSearchParams({ contentId: String(contentId) });
  if (positiveSourceId(page)) params.set("sourcePage", String(page));
  const range = time && referenceTimeRange(time.start, time.end);
  if (range) {
    params.set("sourceStart", String(range.start));
    if (range.end !== undefined) params.set("sourceEnd", String(range.end));
  }
  return `/lms/student/courses/${courseId}/learn?${params}`;
}

export function referenceVideoRange(contentId: number, selectedContentId: string | null, start: string | null, end: string | null): ReferenceTimeRange | undefined {
  return positiveSourceId(selectedContentId) === contentId ? referenceTimeRange(start, end) : undefined;
}

export function referencePdfPage(contentId: number, selectedContentId: string | null, page: string | null): number | undefined {
  return positiveSourceId(selectedContentId) === contentId ? positiveSourceId(page) : undefined;
}
