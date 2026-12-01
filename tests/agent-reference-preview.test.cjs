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

test("preview hides denied excerpts and renders retrieved text without executing markup", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { sourceLoader } = require("./helpers/load-source.cjs");
  const Box = ({ children }) => React.createElement("div", null, children);
  const reference = { title: "Source", content: "<script>private excerpt</script>", source_type: "material", content_id: 1771 };
  const render = state => {
    const { ReferencePreview } = sourceLoader({
      "@/components/ui/dialog": Object.fromEntries(["Dialog", "DialogContent", "DialogHeader", "DialogTitle", "DialogDescription"].map(name => [name, Box])),
      "@/hooks/lms/agent/useReferencePreview": { useReferencePreview: () => state },
    })("src/components/lms/agent/ReferencePreview.tsx");
    return renderToStaticMarkup(React.createElement(ReferencePreview, { reference, onClose() {} }));
  };
  const denied = render({ status: "unavailable" });
  assert.doesNotMatch(denied, /private excerpt|href=/);
  const loading = render({ status: "loading" });
  assert.doesNotMatch(loading, /private excerpt|href=/);
  const allowed = render({ status: "ready", location: { courseTitle: "Course", sectionTitle: "Chapter", lessonTitle: "Lesson", href: "/lms/student/courses/27/learn?contentId=1771" } });
  assert.match(allowed, /Course → Chapter → Lesson/);
  assert.match(allowed, /&lt;script&gt;private excerpt&lt;\/script&gt;/);
  assert.doesNotMatch(allowed, /<script>/);
  assert.match(allowed, /target="_blank"/);
});
