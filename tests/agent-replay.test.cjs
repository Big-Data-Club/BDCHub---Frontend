const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { sourceLoader } = require("./helpers/load-source.cjs");
const { hookHarness } = require("./helpers/hook-harness.cjs");
const stream = sourceLoader()("src/lib/agent-stream.ts");
const original = {
  fetch: global.fetch,
  window: global.window,
  localStorage: global.localStorage,
};
afterEach(() => Object.assign(global, original));
const sid = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
const sse = (id, type, data) =>
  `id: ${id}\ndata: ${JSON.stringify({ type, session_id: sid, data })}\n\n`;

test("fragmented UTF8 events advance cursor only on complete event and ignore duplicates", async () => {
  const bytes = new TextEncoder().encode(
    sse(1, "text_delta", { delta: "Tiếng Việt" }) +
      sse(1, "text_delta", { delta: "duplicate" }) +
      sse(2, "done", {}),
  );
  const response = new Response(
    new ReadableStream({
      start(c) {
        for (let i = 0; i < bytes.length; i += 3)
          c.enqueue(bytes.slice(i, i + 3));
        c.close();
      },
    }),
  );
  const events = [],
    cursor = { value: 0 };
  assert.equal(
    await stream.readAgentStream(
      response,
      (e) => events.push(e),
      cursor,
      new AbortController().signal,
    ),
    true,
  );
  assert.deepEqual(
    events.map((e) => e.type),
    ["text_delta", "done"],
  );
  assert.equal(events[0].data.delta, "Tiếng Việt");
  assert.equal(cursor.value, 2);
});
test("EOF is reconnectable and unnumbered terminal error is not swallowed", async () => {
  const cursor = { value: 0 },
    events = [];
  assert.equal(
    await stream.readAgentStream(
      new Response(sse(1, "text_delta", { delta: "x" })),
      (e) => events.push(e),
      cursor,
      new AbortController().signal,
    ),
    false,
  );
  assert.equal(
    await stream.readAgentStream(
      new Response('data: {"type":"error","data":{}}\n\n'),
      (e) => events.push(e),
      cursor,
      new AbortController().signal,
    ),
    true,
  );
  assert.equal(events.length, 2);
});
test("session storage separates user and role and tolerates blocked storage", () => {
  const data = new Map();
  global.localStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
  stream.rememberAgentSession(1, "mentor", sid);
  assert.equal(stream.storedAgentSession(1, "mentor"), sid);
  assert.equal(stream.storedAgentSession(2, "mentor"), null);
  assert.equal(stream.storedAgentSession(1, "teacher"), null);
  global.localStorage = {
    getItem() {
      throw Error("blocked");
    },
    setItem() {
      throw Error("blocked");
    },
  };
  assert.equal(stream.storedAgentSession(1, "mentor"), null);
  stream.rememberAgentSession(1, "mentor", sid);
});
function setup() {
  const data = new Map();
  global.localStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
  global.window = {
    location: { search: "" },
    addEventListener() {},
    removeEventListener() {},
  };
  let posted = 0,
    cancelled = 0,
    replayed = 0,
    requestId,
    controller;
  global.fetch = async (url, opts) => {
    assert.equal(url, "/api/ai/agents/chat");
    posted++;
    requestId = JSON.parse(opts.body).request_id;
    return new Response(
      new ReadableStream({
        start(c) {
          controller = c;
          c.enqueue(
            new TextEncoder().encode(sse(1, "text_delta", { delta: "first" })),
          );
        },
      }),
    );
  };
  const api = {
    createNewSession: async () => ({ session_id: sid }),
    getActiveExecution: async () =>
      requestId
        ? { session_id: sid, request_id: requestId, status: "running" }
        : null,
    getSessionMessages: async () => [],
    resumeExecution: async (s, r, after) => {
      assert.equal(s, sid);
      assert.equal(r, requestId);
      replayed++;
      return new Response(
        (after < 1 ? sse(1, "text_delta", { delta: "first" }) : "") +
          sse(2, "text_delta", { delta: " second" }) +
          sse(3, "done", {}),
      );
    },
    cancelExecution: async () => {
      cancelled++;
      controller.enqueue(
        new TextEncoder().encode(
          sse(2, "error", { code: "execution_interrupted" }),
        ),
      );
      controller.close();
    },
  };
  const mount = () =>
    hookHarness(
      "src/hooks/lms/agent/useAgentChat.ts",
      "useAgentChat",
      [{ agentType: "mentor", userId: 1 }],
      {
        "next/navigation": { usePathname: () => "/lms" },
        "src/services/ai/agentService.ts": { agentService: api },
      },
    );
  return {
    mount,
    api,
    get posted() {
      return posted;
    },
    get cancelled() {
      return cancelled;
    },
    get replayed() {
      return replayed;
    },
    drop() {
      controller.error(Error("network"));
    },
    finish() {
      try {
        controller.enqueue(new TextEncoder().encode(sse(2, "done", {})));
        controller.close();
      } catch {
        /* detached reader */
      }
    },
  };
}
test("navigation detaches; remount attaches same turn without another POST or cancel", async () => {
  const env = setup(),
    h = env.mount(),
    pending = h.value.sendMessage("question");
  await h.flush();
  assert.equal(env.posted, 1);
  h.unmount();
  const restored = env.mount();
  await restored.flush();
  await restored.flush();
  assert.equal(env.posted, 1);
  assert.equal(env.cancelled, 0);
  assert.equal(env.replayed, 1);
  assert.equal(restored.value.messages.at(-1).content, "first second");
  env.finish();
  await pending;
  restored.unmount();
});
test("network disconnect resumes via GET; Stop explicitly requests cancellation", async () => {
  const env = setup(),
    h = env.mount(),
    pending = h.value.sendMessage("question");
  await h.flush();
  env.drop();
  await new Promise((r) => setTimeout(r, 1100));
  await h.flush();
  await pending;
  assert.equal(env.posted, 1);
  assert.equal(env.replayed, 1);
  assert.equal(h.value.messages.at(-1).content, "first second");
  const next = h.value.sendMessage("next");
  await h.flush();
  h.value.stopStreaming();
  await h.flush();
  assert.equal(env.cancelled, 1);
  assert.equal(h.value.isStreaming, false);
  env.finish();
  await next;
  h.unmount();
});

test("idle stream times out for reconnect and abort promptly closes a pending reader", async () => {
  const waiting = () => new Response(new ReadableStream({ start() {} }));
  await assert.rejects(
    stream.readAgentStream(
      waiting(),
      () => {},
      { value: 0 },
      new AbortController().signal,
      10,
    ),
    /idle timeout/,
  );
  const abort = new AbortController();
  const pending = stream.readAgentStream(
    waiting(),
    () => {},
    { value: 0 },
    abort.signal,
  );
  abort.abort();
  assert.equal(await pending, false);
});

test("BFF requires login, injects owner identity and rejects cross-origin cancellation", async () => {
  let identity = null,
    upstream = [];
  const route = sourceLoader({
    "next-auth": { getServerSession: async () => identity },
    "src/app/api/auth/[...nextauth]/authOptions.ts": { authOptions: {} },
  })("src/app/api/ai/agents/sessions/[sessionId]/turn/route.ts");
  const context = { params: Promise.resolve({ sessionId: sid }) };
  const base = `https://app.example/api/ai/agents/sessions/${sid}/turn`;
  global.fetch = async (url, options) => {
    upstream.push({ url, options });
    return Response.json({ turn: null });
  };
  assert.equal((await route.GET(new Request(base), context)).status, 401);
  assert.equal(upstream.length, 0);
  identity = { user: { id: 17 } };
  assert.equal(
    (await route.GET(new Request(base + "?user_id=999"), context)).status,
    200,
  );
  assert.equal(new URL(upstream[0].url).searchParams.get("user_id"), "17");
  assert.equal(
    (
      await route.GET(
        new Request(base + "?stream=1&request_id=invalid"),
        context,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await route.POST(
        new Request(base, {
          method: "POST",
          headers: { Origin: "https://evil.example" },
          body: "{}",
        }),
        context,
      )
    ).status,
    403,
  );
  const requestId = "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb";
  assert.equal(
    (
      await route.POST(
        new Request(base, {
          method: "POST",
          body: JSON.stringify({ request_id: requestId, user_id: 999 }),
        }),
        context,
      )
    ).status,
    200,
  );
  assert.equal(JSON.parse(upstream.at(-1).options.body).user_id, 17);
});

test("switching sessions ignores late events; a double send starts one producer", async () => {
  const env = setup(),
    h = env.mount();
  const first = h.value.sendMessage("question");
  const duplicate = h.value.sendMessage("duplicate");
  await h.flush();
  await duplicate;
  assert.equal(env.posted, 1);
  env.api.getActiveExecution = async () => null;
  env.api.getSessionMessages = async () => [
    {
      id: "77",
      role: "assistant",
      content: "other session",
      created_at: new Date().toISOString(),
    },
  ];
  const other = "cccccccc-cccc-4ccc-cccc-cccccccccccc";
  await h.value.switchSession(other);
  await h.flush();
  env.finish();
  await first;
  await h.flush();
  assert.equal(h.value.sessionId, other);
  assert.equal(h.value.messages.at(-1).content, "other session");
  assert.equal(env.cancelled, 0);
  h.unmount();
});
