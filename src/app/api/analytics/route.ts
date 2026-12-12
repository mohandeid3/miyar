import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { path, visitorId } = await req.json();
    if (!path || typeof path !== "string") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const db = readDb();
    const events = db.analytics || [];
    events.push({
      path,
      visitorId: String(visitorId || "anon"),
      timestamp: Date.now(),
    });
    // Keep last 2000 events
    db.analytics = events.slice(-2000);
    writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function GET() {
  const db = readDb();
  const events = db.analytics || [];
  const now = Date.now();
  const fiveMinAgo = now - 5 * 60 * 1000;

  const uniqueVisitors = new Set(events.map((e) => e.visitorId)).size;
  const activeNow = new Set(
    events.filter((e) => e.timestamp >= fiveMinAgo).map((e) => e.visitorId)
  ).size;

  const pageCounts: Record<string, number> = {};
  for (const e of events) {
    pageCounts[e.path] = (pageCounts[e.path] || 0) + 1;
  }

  const topPages = Object.entries(pageCounts)
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const recentEvents = [...events]
    .reverse()
    .slice(0, 12)
    .map((e) => ({
      path: e.path,
      time: new Date(e.timestamp).toLocaleTimeString("ar-EG"),
    }));

  return NextResponse.json({
    totalViews: events.length,
    uniqueVisitors,
    activeNow,
    topPages,
    recentEvents,
  });
}
