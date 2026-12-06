import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

function service(projects, project) {
  const calls = [];
  const exports = {};
  const source = readFileSync(new URL("../../src/services/ai/studioService.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(compiled, { exports, fetch: async (url, init) => {
    calls.push({ url, init });
    const value = url.includes("?course_id=") ? { projects } : project;
    return new Response(JSON.stringify(value), { status: value?.error ? 503 : 200 });
  } });
  return { api: exports.studioService, calls };
}

test("menu entry resumes the server's active job with GET only", async () => {
  const { api, calls } = service([{ id: "done", status: "ready" }, { id: "active", status: "generating" }], { id: "active", course_id: 65 });
  const result = await api.recoverProject(65, null);
  assert.equal(result.project.id, "active");
  assert.equal(calls[1].url, "/api/ai/studio/projects/active");
  assert.ok(calls.every(c => !c.init.method && c.init.cache === "no-store"));
});

test("saved URL takes priority over another running project", async () => {
  const { api, calls } = service([{ id: "active", status: "planning" }], { id: "saved", course_id: 65 });
  assert.equal((await api.recoverProject(65, "saved")).project.id, "saved");
  assert.equal(calls[1].url, "/api/ai/studio/projects/saved");
});

test("completed projects remain discoverable without starting another job", async () => {
  const { api, calls } = service([{ id: "done", status: "ready" }]);
  const result = await api.recoverProject(65, null);
  assert.equal(result.project, null);
  assert.equal(result.projects[0].id, "done");
  assert.equal(calls.length, 1);
});

test("wrong-course URL and offline recovery fail without enqueueing work", async () => {
  const wrong = service([], { id: "other", course_id: 99 });
  await assert.rejects(wrong.api.recoverProject(65, "other"), /khóa học/);
  const offline = service([], { error: "offline" });
  await assert.rejects(offline.api.recoverProject(65, "saved"), /offline/);
  assert.ok([...wrong.calls, ...offline.calls].every(c => !c.init.method));
});
