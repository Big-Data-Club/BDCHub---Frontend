import { lmsService } from "./lmsService";
import { positiveSourceId, referenceLessonUrl, type ReferenceTimeRange } from "@/lib/agent-reference-location";

export interface ReferenceLocation {
  courseTitle: string;
  sectionTitle: string;
  lessonTitle: string;
  href: string;
}

/** Resolve lazily through authenticated LMS APIs; no file URLs or cross-user cache. */
export async function resolveReferenceLocation(contentId: number, page?: number, time?: ReferenceTimeRange): Promise<ReferenceLocation> {
  if (!positiveSourceId(contentId)) throw new Error("Invalid source");
  const { data: content } = await lmsService.getContent(contentId);
  if (positiveSourceId(content?.id) !== contentId || !positiveSourceId(content.section_id)) throw new Error("Source unavailable");
  const { data: section } = await lmsService.getSection(content.section_id);
  const courseId = positiveSourceId(section?.course_id);
  if (!courseId || positiveSourceId(section?.id) !== content.section_id) throw new Error("Source unavailable");
  const { data: course } = await lmsService.getCourse(courseId);
  const href = referenceLessonUrl(courseId, contentId, page, content.type === "VIDEO" ? time : undefined);
  if (!href || positiveSourceId(course?.id) !== courseId) throw new Error("Source unavailable");
  return { courseTitle: course.title, sectionTitle: section.title, lessonTitle: content.title, href };
}
