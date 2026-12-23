import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { NextResponse } from "next/server";

const DUTYLOG_URL = process.env.DUTYLOG_SERVICE_URL || "http://dutylog-service:8086";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(`${DUTYLOG_URL}/api/v1/organizations`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch (err) {
    console.error("Failed to fetch organizations from DutyLog:", err);
    return NextResponse.json({ error: "Organizations unavailable" }, { status: 502 });
  }
}
