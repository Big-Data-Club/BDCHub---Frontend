import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function POST(request: NextRequest) {
  // The upstream scope check must use the signed-in user, even when a course is selected in the browser.
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user?.id);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return NextResponse.json(null, { status: 401 });
  }

  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object") {
    return NextResponse.json(null, { status: 400 });
  }

  try {
    const upstream = await fetch(`${process.env.AI_SERVICE_URL || "http://ai-service:8000"}/ai/agents/course-search`, {
      method: "POST",
      cache: "no-store",
      signal: request.signal,
      headers: { "Content-Type": "application/json", "X-AI-Secret": process.env.AI_SERVICE_SECRET || "" },
      body: JSON.stringify({
        user_id: userId,
        course_id: input.course_id,
        role: input.role,
        query: input.query,
        graph: input.graph,
        personalize: input.personalize,
      }),
    });
    if (!upstream.ok) return NextResponse.json(null, { status: upstream.status });
    return new Response(upstream.body, {
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(null, { status: 503 });
  }
}
