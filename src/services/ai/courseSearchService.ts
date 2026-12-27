import { lmsApiClient } from "@/services/lms/lmsApiClient";
import type { CourseSearchProfileResponse, CourseSearchResult, CourseSearchRole } from "@/types/ai/courseSearch";

export interface SearchCourse { id: number; title: string }

export async function listSearchCourses(role: CourseSearchRole): Promise<SearchCourse[]> {
  const response = await lmsApiClient.get("/courses/searchable", { params: { role } });
  return response.data.data;
}

async function requestSearch<T>(body: object, signal: AbortSignal): Promise<T> {
  const response = await fetch("/api/ai/agents/course-search", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), signal,
  });
  if (!response.ok) {
    throw new Error(response.status === 403
      ? "Bạn chưa có quyền tra cứu khóa học này ở vai trò đang dùng."
      : "Tạm thời chưa thể truy cập Tra cứu. Hãy thử lại.");
  }
  return response.json();
}

export function fetchSearchProfile(courseId: number, role: CourseSearchRole, signal: AbortSignal) {
  return requestSearch<CourseSearchProfileResponse>({ course_id: courseId, role }, signal);
}

export function searchCourse(
  courseId: number, role: CourseSearchRole, query: string,
  options: { graph: boolean; personalize: boolean }, signal: AbortSignal,
) {
  return requestSearch<CourseSearchResult>({ course_id: courseId, role, query, ...options }, signal);
}
