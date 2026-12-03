import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
  cancel = false,
) {
  const session = await getServerSession(authOptions);
  const userId = Number(
    (session?.user as any)?.id ?? (session?.user as any)?.userId,
  );
  if (!session?.user || !Number.isSafeInteger(userId) || userId <= 0) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const origin = request.headers.get("Origin");
  if (cancel && origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const { sessionId } = await context.params;
  if (!/^[a-f0-9-]{36}$/.test(sessionId))
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  const query = new URL(request.url).searchParams;
  const stream = !cancel && query.get("stream") === "1";
  const params = new URLSearchParams({ user_id: String(userId) });
  let body: string | undefined;
  try {
    if (stream) {
      const id = query.get("request_id") || "";
      const after = query.get("after") || "0";
      if (
        !/^[a-f0-9-]{36}$/.test(id) ||
        !/^\d{1,5}$/.test(after) ||
        Number(after) > 20000
      )
        throw new Error("Invalid cursor");
      params.set("request_id", id);
      params.set("after", after);
    }
    if (cancel) {
      const value = await request.json();
      if (!/^[a-f0-9-]{36}$/.test(value.request_id || ""))
        throw new Error("Invalid request ID");
      body = JSON.stringify({ request_id: value.request_id, user_id: userId });
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid turn request" },
      { status: 400 },
    );
  }
  try {
    const url = `${process.env.AI_SERVICE_URL || "http://ai-service:8000"}/ai/agents/sessions/${encodeURIComponent(sessionId)}/turn${cancel ? "/cancel" : stream ? "/events" : ""}`;
    const response = await fetch(`${url}?${params}`, {
      method: cancel ? "POST" : "GET",
      body,
      cache: "no-store",
      signal: request.signal,
      headers: {
        "X-AI-Secret": process.env.AI_SERVICE_SECRET || "",
        "Content-Type": "application/json",
      },
    });
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") || "application/json",
        "Cache-Control": "no-store, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Chat execution temporarily unavailable" },
      { status: 503 },
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  return proxy(request, context);
}
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  return proxy(request, context, true);
}
