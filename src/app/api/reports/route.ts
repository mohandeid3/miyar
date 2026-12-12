import { NextResponse } from "next/server";
import { readDb, writeDb, ReportItem } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.reports || []);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.targetId || !body.reason) {
      return NextResponse.json({ error: "بيانات البلاغ ناقصة" }, { status: 400 });
    }
    const db = readDb();
    const item: ReportItem = {
      id: Date.now(),
      targetType: body.targetType || "post",
      targetId: String(body.targetId),
      targetTitle: String(body.targetTitle || "محتوى مُبلّغ عنه"),
      reporter: String(body.reporter || "عضو في معيار"),
      reason: String(body.reason),
      status: "pending",
      createdAt: new Date().toLocaleDateString("ar-EG"),
    };
    db.reports = [item, ...(db.reports || [])];
    writeDb(db);
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إرسال البلاغ" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, removePost } = body;
    const db = readDb();
    const report = (db.reports || []).find((r) => r.id === Number(id));
    if (!report) {
      return NextResponse.json({ error: "البلاغ غير موجود" }, { status: 404 });
    }
    if (status === "resolved" || status === "dismissed") {
      report.status = status;
    }
    if (removePost && report.targetType === "post") {
      db.posts = (db.posts || []).filter((p) => String(p.id) !== report.targetId);
    }
    writeDb(db);
    return NextResponse.json(report);
  } catch {
    return NextResponse.json({ error: "تعذر تحديث البلاغ" }, { status: 400 });
  }
}
