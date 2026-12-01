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

export function referenceLessonUrl(courseId: number, contentId: number, page?: number): string | undefined {
  if (!positiveSourceId(courseId) || !positiveSourceId(contentId)) return undefined;
  const params = new URLSearchParams({ contentId: String(contentId) });
  if (positiveSourceId(page)) params.set("sourcePage", String(page));
  return `/lms/student/courses/${courseId}/learn?${params}`;
}

export function referencePdfPage(contentId: number, selectedContentId: string | null, page: string | null): number | undefined {
  return positiveSourceId(selectedContentId) === contentId ? positiveSourceId(page) : undefined;
}
