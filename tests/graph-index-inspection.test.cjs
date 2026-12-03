const { test } = require("node:test");
const assert = require("node:assert/strict");
const { hookHarness } = require("./helpers/hook-harness.cjs");
const { sourceLoader } = require("./helpers/load-source.cjs");
const empty = () => null;
function elements(node) {
  if (!node || typeof node !== "object") return [];
  return [node, ...[node.props?.children].flat(Infinity).flatMap(elements)];
}
const chunk = {
  id: 10,
  chunk_index: 0,
  content_id: 100,
  course_id: 27,
  node_id: null,
  source_type: "video",
  chunk_text: "[Visual evidence at 00:00] visible code",
  start_time_sec: 0,
  end_time_sec: 1,
  language: "en",
};
const overrides = {
  "src/components/markdown/MarkdownRenderer.tsx": {
    __esModule: true,
    default: empty,
  },
};

test("visual chunk keeps zero timestamp and owner-resolved source identifiers", () => {
  let preview;
  const { GraphChunkCard, chunkModality } = sourceLoader(overrides)(
    "src/components/lms/teacher/ai/GraphChunkCard.tsx",
  );
  assert.equal(chunkModality(chunk), "video_visual");
  const tree = GraphChunkCard({
    chunk,
    onPreview: (value) => {
      preview = value;
    },
  });
  elements(tree)
    .find((node) => node.type === "button")
    .props.onClick();
  assert.equal(preview.content_id, 100);
  assert.equal(preview.start_time_sec, 0);
  assert.equal(preview.end_time_sec, 1);
  assert.equal(preview.source_type, "material");
  assert.equal(preview.content, chunk.chunk_text);
  assert.equal(preview.url, undefined);
  const missing = GraphChunkCard({
    chunk: { ...chunk, content_id: null },
    onPreview: () => {},
  });
  assert.equal(
    elements(missing).find((node) => node.type === "button").props.disabled,
    true,
  );
});

test("inspector is lazy, retains unassigned chunks, filters nodes and ignores stale responses", async () => {
  const requests = [],
    filters = [];
  const result = {
    contents: [
      { content_id: 100, chunks: 27, visual_chunks: 1, unassigned: 1 },
    ],
    counts: [{ modality: "video_visual", chunks: 1, unassigned: 1 }],
    total: 27,
    offset: 0,
    limit: 25,
    node_ids: [7],
    chunks: [chunk],
  };
  const api = {
    inspectCourseIndex: async (cid, params) =>
      new Promise((resolve) => requests.push({ cid, params, resolve })),
  };
  const h = hookHarness(
    "src/components/lms/teacher/ai/GraphIndexInspector.tsx",
    "GraphIndexInspector",
    [{ courseId: 27, nodes: [], onFilter: (ids) => filters.push(ids) }],
    {
      "src/services/ai/aiService.ts": { __esModule: true, default: api },
      "src/components/lms/agent/ReferencePreview.tsx": {
        ReferencePreview: empty,
      },
      ...overrides,
    },
  );
  assert.equal(requests.length, 0);
  elements(h.value)
    .find((node) => node.type === "button")
    .props.onClick();
  h.render();
  assert.equal(requests.length, 1);
  requests[0].resolve(result);
  await h.flush();
  let selectors = elements(h.value).filter((node) => node.type === "select");
  selectors
    .find((node) => node.props["aria-label"] === "Lọc nội dung đã index")
    .props.onChange({ target: { value: "100" } });
  h.render();
  assert.equal(requests[1].params.content_id, 100);
  selectors = elements(h.value).filter((node) => node.type === "select");
  selectors
    .find((node) => node.props["aria-label"] === "Lọc loại bằng chứng")
    .props.onChange({ target: { value: "video_visual" } });
  h.render();
  assert.equal(requests[2].params.modality, "video_visual");
  requests[2].resolve({ ...result, node_ids: [], total: 1 });
  await h.flush();
  assert.deepEqual(filters.at(-1), []);
  requests[1].resolve(result);
  await h.flush();
  assert.deepEqual(filters.at(-1), []);
  assert.equal(
    elements(h.value).filter((node) => node.props?.chunk?.id === 10).length,
    1,
  );
  const scroll = elements(h.value).find(
    (node) => node.props?.["data-testid"] === "index-inspector-scroll",
  );
  assert.match(scroll.props.className, /overflow-y-auto/);
  elements(h.value)
    .find((node) => node.type === "button")
    .props.onClick();
  h.render();
  assert.equal(filters.at(-1), null);
  h.unmount();
});
