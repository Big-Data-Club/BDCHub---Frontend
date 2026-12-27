"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCourseSearch } from "@/hooks/lms/agent/useCourseSearch";
import Link from "@/lib/tenant/Link";
import { formatReferenceTime, referenceLessonUrl, referenceTimeRange } from "@/lib/agent-reference-location";
import type { CourseSearchHit, CourseSearchProfile, CourseSearchResult, CourseSearchRole } from "@/types/ai/courseSearch";

const box = "rounded-xl border border-slate-200/80 bg-white p-3 dark:border-blue-500/20 dark:bg-[#0A1628]";
const secondary = "text-sm text-slate-600 dark:text-slate-400";
const action = "text-sm font-medium text-blue-700 hover:underline dark:text-cyan-400";
const graphStatus = {
  disabled: "Đã tắt mở rộng khái niệm.",
  no_seeds: "Chưa có khái niệm gắn với đoạn tìm được.",
  completed: "Đã kiểm tra các khái niệm liên quan trong khóa.",
  unavailable: "Sơ đồ kiến thức tạm thời không khả dụng.",
};
const profileStatus = {
  off: "",
  applied: "Hồ sơ ôn tập đã điều chỉnh điểm của một số kết quả trước khi xếp hạng cuối.",
  no_match: "Lượt này chưa có kiến thức tiên quyết cần ôn phù hợp với truy vấn.",
  unavailable: "Chưa lấy được hồ sơ ôn tập.",
};

function SearchProfile({ profile, role, error, retry, openConcept }: {
  profile?: CourseSearchProfile; role: CourseSearchRole; error: string; retry: () => void; openConcept: (title: string) => void;
}) {
  return (
    <details className={box}>
      <summary className="cursor-pointer text-sm font-semibold">{role === "student" ? "Hồ sơ học tập của tôi" : "Hồ sơ giảng dạy của khóa"}</summary>
      <div className={`mt-2 space-y-2 ${secondary}`}>
        {(error || profile?.status === "unavailable") && (
          <p>{error || "Tạm thời chưa lấy được hồ sơ."} <button type="button" className={action} onClick={retry}>Thử lại</button></p>
        )}
        {!profile && !error && <p role="status">Đang tải hồ sơ…</p>}
        {profile?.status === "empty" && <p>{role === "student" ? "Chưa có đủ dữ liệu học tập cho khóa này." : "Chưa có khái niệm đủ dữ liệu từ ít nhất 5 học viên trong 30 ngày qua."}</p>}
        {profile?.status === "ready" && (
          <>
            {role === "student" && <p>{profile.completed_lessons ?? 0} bài đã hoàn thành · {profile.correct_checks_count ?? 0} lượt đúng · {profile.incorrect_checks_count ?? 0} lượt sai ở Quick Check</p>}
            {profile.concepts.length > 0 && (
              <ul className="space-y-1">
                {profile.concepts.map(concept => (
                  <li key={concept.node_id}>
                    <button type="button" className={action} onClick={() => openConcept(concept.title)}>{concept.title}</button>
                    {role === "student"
                      ? " · Nên ôn lại"
                      : ` · ${concept.incorrect_checks}/${concept.total_checks} lượt sai từ ${concept.learner_count} học viên trong 30 ngày qua`}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </details>
  );
}

function SearchResultCard({ hit, role, courseId }: { hit: CourseSearchHit; role: CourseSearchRole; courseId: number }) {
  const { reference, trace } = hit;
  const time = referenceTimeRange(reference.start_time_sec, reference.end_time_sec);
  const lessonHref = role === "teacher"
    ? `/lms/teacher/courses/${courseId}/content`
    : referenceLessonUrl(courseId, reference.content_id ?? 0, reference.page_number, time);
  return (
    <li className={`${box} min-w-0 space-y-2`}>
      <h3 className="break-words text-sm font-semibold">{reference.title}</h3>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        {[reference.page_number ? `Trang ${reference.page_number}` : null, time ? `Video · ${formatReferenceTime(time.start)}` : null, trace.concept].filter(Boolean).join(" · ")}
      </p>
      <p className="max-h-40 overflow-auto whitespace-pre-wrap break-words text-sm leading-6">{reference.content}</p>
      <details className={secondary}>
        <summary className="cursor-pointer font-medium">Vì sao hiện kết quả này?</summary>
        <ul className="mt-2 space-y-1">
          {trace.keyword_rank && <li>Khớp từ khóa · hạng {trace.keyword_rank}</li>}
          {trace.vector_rank && <li>Gần về ngữ nghĩa · hạng {trace.vector_rank}</li>}
          {trace.via_graph && <li>Được tìm thấy qua khái niệm liên quan</li>}
          {trace.parent_context && <li>Đoạn trích có thêm ngữ cảnh xung quanh</li>}
          {trace.profile_boost && <li>Được tăng điểm theo kiến thức tiên quyết cần ôn</li>}
          <li>{trace.base_rank ? `Trước khi mở rộng: hạng ${trace.base_rank} · ` : ""}Kết quả cuối: hạng {hit.rank}</li>
        </ul>
      </details>
      {lessonHref && <Link className={`inline-flex items-center gap-1.5 ${action}`} href={lessonHref} target="_blank" rel="noopener noreferrer">
        {role === "teacher" ? "Mở nội dung khóa học" : time ? "Mở đoạn video" : "Mở bài học"}<ExternalLink aria-hidden className="size-3.5" />
      </Link>}
    </li>
  );
}

const relationLabel: Record<string, string> = {
  PREREQUISITE: "tiên quyết", RELATED: "liên quan", EXTENDS: "mở rộng",
  EQUIVALENT: "tương đương", CONTRASTS_WITH: "đối chiếu",
};

function SearchResults({ result, role, courseId, openConcept }: {
  result: CourseSearchResult; role: CourseSearchRole; courseId: number; openConcept: (title: string) => void;
}) {
  const { results, trace } = result;
  return (
    <section className="space-y-2" aria-label="Kết quả tra cứu">
      <p role="status" className={secondary}>
        {results.length ? `${results.length} đoạn trích · ${(trace.elapsed_ms / 1000).toFixed(1)} giây truy xuất` : "Chưa tìm thấy đoạn phù hợp. Hãy thử từ khóa trong bài hoặc tên khái niệm."}
      </p>
      <details className={box}>
        <summary className="cursor-pointer text-sm font-semibold">Luồng truy xuất</summary>
        <div className={`mt-2 space-y-1 ${secondary}`}>
          <p>Từ khóa và ngữ nghĩa → {trace.candidate_count} đoạn ứng viên → {results.length} kết quả</p>
          <p>{graphStatus[trace.graph_status]}</p>
          {trace.prerequisites.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Lộ trình kiến thức</span>
              {trace.prerequisites.map((title, index) => (
                <span key={index}>{index > 0 && <span aria-hidden>→ </span>}<button type="button" className={action} onClick={() => openConcept(title)}>{title}</button></span>
              ))}
            </div>
          )}
          {trace.edges.length > 0 && <ul className="space-y-1">{trace.edges.map((edge, index) => (
            <li key={index}>{edge.from} → {edge.to} <span className="text-xs">({relationLabel[edge.type] ?? edge.type})</span></li>
          ))}</ul>}
          {trace.personalization !== "off" && <p>{profileStatus[trace.personalization]}</p>}
        </div>
      </details>
      <ol className="space-y-2">
        {results.map(hit => <SearchResultCard key={hit.chunk_id} hit={hit} courseId={courseId} role={role} />)}
      </ol>
    </section>
  );
}

export function CourseSearchDialog({ role, preferredCourse }: { role: CourseSearchRole; preferredCourse?: number }) {
  const data = useCourseSearch(role, preferredCourse);
  const [query, setQuery] = useState("");
  const [graph, setGraph] = useState(true);
  const [personalize, setPersonalize] = useState(false);
  const canPersonalize = role === "student" && graph && !!data.profile?.profile.concepts.length;

  function openConcept(title: string) {
    setQuery(title);
    void data.submit(title, graph, canPersonalize && personalize);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void data.submit(query, graph, canPersonalize && personalize);
  }

  return (
    <DialogContent className="max-h-[90dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto rounded-xl border-slate-200 bg-slate-50 p-4 sm:p-6 dark:border-blue-500/20 dark:bg-[#070E1C]">
      <DialogHeader className="pr-7 text-left">
        <DialogTitle className="flex items-center gap-2"><Search aria-hidden className="size-5 text-blue-600 dark:text-cyan-400" />Tra cứu tài liệu</DialogTitle>
        <DialogDescription>Tìm đoạn bài giảng, slide hoặc video trong khóa học.</DialogDescription>
      </DialogHeader>
      <form className={`space-y-3 ${box}`} onSubmit={submit}>
        <label className="grid gap-1 text-sm font-medium">
          Khóa học
          <select value={data.courseId} onChange={e => data.chooseCourse(Number(e.target.value))} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm dark:border-blue-500/25 dark:bg-[#070E1C]">
            <option value={0}>{data.coursesLoading ? "Đang tải khóa học…" : "Chọn khóa học"}</option>
            {preferredCourse && !data.courses.some(course => course.id === preferredCourse) && <option value={preferredCourse}>Khóa đang mở</option>}
            {data.courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </label>
        {data.coursesError && <p role="alert" className={secondary}>Chưa tải được danh sách khóa học. <button type="button" onClick={data.retryCourses} className={action}>Thử lại</button></p>}
        {!data.coursesError && !data.coursesLoading && !data.courses.length && !preferredCourse && <p className={secondary}>Chưa có khóa học phù hợp với vai trò hiện tại.</p>}
        <div className="flex gap-2">
          <Input value={query} onChange={e => setQuery(e.target.value)} maxLength={1000} aria-label="Nội dung cần tìm" placeholder="Ví dụ: consumer group hoạt động thế nào?" className="min-w-0" />
          <Button type="submit" disabled={!data.courseId || !query.trim() || data.pending}>
            {data.pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Search aria-hidden className="size-4" />}Tìm
          </Button>
        </div>
        <div className={`flex flex-wrap gap-x-4 gap-y-2 ${secondary}`}>
          <label className="flex items-center gap-2"><input type="checkbox" checked={graph} onChange={e => { setGraph(e.target.checked); data.clearResult(); }} /> Mở rộng qua sơ đồ kiến thức</label>
          {role === "student" && <label className="flex items-center gap-2"><input type="checkbox" checked={canPersonalize && personalize} disabled={!canPersonalize} onChange={e => { setPersonalize(e.target.checked); data.clearResult(); }} /> Ưu tiên phần cần ôn</label>}
        </div>
      </form>
      {data.courseId > 0 && <SearchProfile profile={data.profile?.profile} role={role} error={data.profileError} retry={data.retryProfile} openConcept={openConcept} />}
      {role === "teacher" && !!data.profile?.index_failure_count && (
        <details className={box}>
          <summary className="cursor-pointer text-sm font-semibold text-amber-700 dark:text-amber-300">
            {data.profile.index_failure_count} tài liệu cần kiểm tra lập chỉ mục
          </summary>
          <ul className={`my-2 space-y-1 ${secondary}`}>
            {data.profile.index_failures.map(source => <li key={source.content_id}>{source.title}</li>)}
          </ul>
          <Link className={action} href={`/lms/teacher/courses/${data.courseId}/content`}>Mở nội dung khóa học</Link>
        </details>
      )}
      {data.pending && <p role="status" className={secondary}>Đang tra cứu trong khóa học…</p>}
      {data.error && <p role="alert" className={secondary}>{data.error}</p>}
      {data.result && <SearchResults result={data.result} role={role} courseId={data.courseId} openConcept={openConcept} />}
    </DialogContent>
  );
}
