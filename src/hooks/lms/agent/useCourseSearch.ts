import { useEffect, useRef, useState } from "react";
import { fetchSearchProfile, listSearchCourses, searchCourse, type SearchCourse } from "@/services/ai/courseSearchService";
import type { CourseSearchProfileResponse, CourseSearchResult, CourseSearchRole } from "@/types/ai/courseSearch";

export function useCourseSearch(role: CourseSearchRole, preferredCourse?: number) {
  const [courses, setCourses] = useState<SearchCourse[]>([]);
  const [courseId, setCourseId] = useState(preferredCourse ?? 0);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState(false);
  const [reload, setReload] = useState(0);
  const [profile, setProfile] = useState<CourseSearchProfileResponse>();
  const [profileError, setProfileError] = useState("");
  const [profileReload, setProfileReload] = useState(0);
  const [result, setResult] = useState<CourseSearchResult>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const search = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    setCoursesLoading(true);
    setCoursesError(false);
    listSearchCourses(role).then(items => {
      if (!active) return;
      setCourses(items);
      setCourseId(current => current || items[0]?.id || 0);
    }).catch(() => { if (active) setCoursesError(true); })
      .finally(() => { if (active) setCoursesLoading(false); });
    return () => { active = false; };
  }, [role, reload]);

  useEffect(() => {
    if (!courseId) return;
    const controller = new AbortController();
    setProfile(undefined);
    setProfileError("");
    fetchSearchProfile(courseId, role, controller.signal).then(profile => {
      if (!controller.signal.aborted) setProfile(profile);
    }).catch((cause: Error) => {
      if (!controller.signal.aborted) setProfileError(cause.message);
    });
    return () => controller.abort();
  }, [courseId, role, profileReload]);

  useEffect(() => () => search.current?.abort(), []);

  function clearResult() {
    search.current?.abort();
    setResult(undefined);
    setPending(false);
    setError("");
  }

  function chooseCourse(id: number) {
    if (id === courseId) return;
    clearResult();
    setProfile(undefined);
    setProfileError("");
    setCourseId(id);
  }

  async function submit(query: string, graph: boolean, personalize: boolean) {
    if (!courseId || !query.trim()) return;
    clearResult();
    const controller = new AbortController();
    search.current = controller;
    setPending(true);
    try {
      const data = await searchCourse(courseId, role, query.trim(), { graph, personalize }, controller.signal);
      if (!controller.signal.aborted) setResult(data);
    } catch (cause) {
      if (!controller.signal.aborted) setError((cause as Error).message);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return {
    courses, courseId, coursesLoading, coursesError, chooseCourse,
    retryCourses: () => setReload(n => n + 1), profile, profileError,
    retryProfile: () => setProfileReload(n => n + 1),
    result, pending, error, submit, clearResult,
  };
}
