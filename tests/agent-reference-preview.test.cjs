const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function load(file, dependencies = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, "../src", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(name => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  }, module, module.exports);
  return module.exports;
}
const helpers = load("lib/agent-reference-location.ts");
function resolver(lmsService) {
  return load("services/lms/referenceService.ts", {
    "./lmsService": { lmsService },
    "@/lib/agent-reference-location": helpers,
  }).resolveReferenceLocation;
}

test("source links reject unsafe URLs and malformed IDs", () => {
  for (const value of [0, -1, 1.5, Infinity, "2e3", "4&redirect=x", Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(helpers.positiveSourceId(value), undefined);
  }
  for (const value of ["javascript:alert(1)", "data:text/html,hello", "https://user:password@example.com", "/internal/file", "//example.com"]) {
    assert.equal(helpers.safeReferenceUrl(value), undefined);
  }
  assert.equal(helpers.safeReferenceUrl("https://example.com/article#part"), "https://example.com/article#part");
  assert.equal(helpers.referenceLessonUrl(27, 1771, 9), "/lms/student/courses/27/learn?contentId=1771&sourcePage=9");
  assert.equal(helpers.referenceLessonUrl(0, 1771), undefined);
});

test("PDF page anchors only apply to the selected source lesson", () => {
  assert.equal(helpers.referencePdfPage(1771, "1771", "9"), 9);
  assert.equal(helpers.referencePdfPage(1772, "1771", "9"), undefined);
  for (const value of [null, "0", "-1", "1.2", "1&script=x"]) {
    assert.equal(helpers.referencePdfPage(1771, "1771", value), undefined);
  }
});

test("video anchors preserve zero and fractional timestamps and reject invalid input", () => {
  assert.deepEqual(helpers.referenceTimeRange(0, 10.5), { start: 0, end: 10.5 });
  assert.deepEqual(helpers.referenceTimeRange(90, 30), { start: 90 });
  for (const value of [null, undefined, "", "-1", Infinity, NaN, "3&script=x", "1e4"]) {
    assert.equal(helpers.referenceTimeRange(value), undefined);
  }
  assert.equal(helpers.referenceVideoRange(1772, "1771", "90", "100"), undefined);
  assert.deepEqual(helpers.referenceVideoRange(1771, "1771", "90", "100"), { start: 90, end: 100 });
  assert.equal(helpers.referenceLessonUrl(27, 1771, undefined, { start: 0, end: 10 }),
    "/lms/student/courses/27/learn?contentId=1771&sourceStart=0&sourceEnd=10");
  assert.equal(helpers.formatReferenceTime(3671.9), "1:01:11");
});

test("only a canonical video lesson receives a video time anchor", async () => {
  for (const type of ["VIDEO", "DOCUMENT"]) {
    const resolve = resolver({
      getContent: async id => ({ data: { id, section_id: 12, title: "Lesson", type } }),
      getSection: async id => ({ data: { id, course_id: 27, title: "Chapter" } }),
      getCourse: async id => ({ data: { id, title: "Course" } }),
    });
    const result = await resolve(1771, undefined, { start: 90, end: 100 });
    assert.equal(result.href.includes("sourceStart=90"), type === "VIDEO");
  }
});

test("video renderer seeks embeds and accepts uploaded files without a separate video URL", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { sourceLoader } = require("./helpers/load-source.cjs");
  const { VideoRenderer } = sourceLoader({
    "next/navigation": { useSearchParams: () => new URLSearchParams("contentId=1771&sourceStart=90&sourceEnd=100") },
    "@/hooks/common/usePageContext": { useSetPageContext: () => ({ patchPageContext() {} }) },
  })("src/components/lms/student/content-renderers/VideoRenderer.tsx");
  const render = content => renderToStaticMarkup(React.createElement(VideoRenderer, { content: { id: 1771, title: "Lecture", ...content } }));
  assert.match(render({ metadata: { video_url: "https://www.youtube.com/watch?v=abcdefghijk" } }), /embed\/abcdefghijk\?start=90/);
  assert.match(render({ metadata: { video_url: "https://vimeo.com/12345" } }), /video\/12345#t=90s/);
  assert.match(render({ file_path: "serve/lecture.mp4" }), /<video[^>]*src="\/files\/serve\/lecture.mp4"/);
  assert.doesNotMatch(render({ id: 1772, metadata: { video_url: "https://vimeo.com/12345" } }), /#t=/);
});

test("preview resolves canonical course hierarchy only on demand and returns no file URL", async () => {
  const calls = [];
  const resolve = resolver({
    getContent: async id => { calls.push(["content", id]); return { data: { id, section_id: 12, title: "Lesson", file_path: "private/file.pdf" } }; },
    getSection: async id => { calls.push(["section", id]); return { data: { id, course_id: 27, title: "Chapter" } }; },
    getCourse: async id => { calls.push(["course", id]); return { data: { id, title: "Course" } }; },
  });
  assert.deepEqual(calls, []);
  assert.deepEqual(await resolve(1771, 9), {
    courseTitle: "Course", sectionTitle: "Chapter", lessonTitle: "Lesson",
    href: "/lms/student/courses/27/learn?contentId=1771&sourcePage=9",
  });
  assert.deepEqual(calls, [["content", 1771], ["section", 12], ["course", 27]]);
});

test("denied or deleted material never resolves a navigation target", async () => {
  const resolve = resolver({ getContent: async () => { throw new Error("403"); } });
  await assert.rejects(resolve(1771), /403/);
  await assert.rejects(resolve(-1), /Invalid source/);
  const mismatch = resolver({ getContent: async () => ({ data: { id: 99, section_id: 12 } }) });
  await assert.rejects(mismatch(1771), /Source unavailable/);
});

test("preview hides denied excerpts and renders Markdown without executing HTML", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { sourceLoader } = require("./helpers/load-source.cjs");
  const Box = ({ children }) => React.createElement("div", null, children);
  const reference = { title: "Source", content: "**Figure**\n\n![Diagram](/diagram.png)\n\n<script>private excerpt</script>", source_type: "material", content_id: 1771 };
  const render = state => {
    const { ReferencePreview } = sourceLoader({
      "@/components/ui/dialog": Object.fromEntries(["Dialog", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription"].map(name => [name, Box])),
      "@/hooks/lms/agent/useReferencePreview": { useReferencePreview: () => state },
      "katex/dist/katex.min.css": {},
    })("src/components/lms/agent/ReferencePreview.tsx");
    return renderToStaticMarkup(React.createElement(ReferencePreview, { reference, onClose() {} }));
  };
  const denied = render({ status: "unavailable" });
  assert.doesNotMatch(denied, /private excerpt|href=/);
  const loading = render({ status: "loading" });
  assert.doesNotMatch(loading, /private excerpt|href=/);
  const allowed = render({ status: "ready", location: { courseTitle: "Course", sectionTitle: "Chapter", lessonTitle: "Lesson", href: "/lms/student/courses/27/learn?contentId=1771" } });
  assert.match(allowed, /Course → Chapter → Lesson/);
  assert.match(allowed, /<strong>Figure<\/strong>/);
  assert.match(allowed, /<img[^>]+alt="Diagram"/);
  assert.match(allowed, /&lt;script&gt;private excerpt&lt;\/script&gt;/);
  assert.doesNotMatch(allowed, /<script>/);
  assert.match(allowed, /target="_blank"/);
});
