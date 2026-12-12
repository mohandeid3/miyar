import { NextResponse } from "next/server";
import { readDb, writeDb, DirectMessage } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const user = searchParams.get("user")?.trim();
  const db = readDb();
  const messages = db.messages || [];

  if (user) {
    return NextResponse.json(
      messages.filter((m) => m.from === user || m.to === user)
    );
  }
  return NextResponse.json(messages);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { from, to, text } = body;
    if (!from || !to || !text) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }
    const db = readDb();
    const msg: DirectMessage = {
      id: Date.now(),
      from: String(from).trim(),
      to: String(to).trim(),
      text: String(text).trim(),
      read: false,
      createdAt: new Date().toLocaleTimeString("ar-EG", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    db.messages = [...(db.messages || []), msg];
    writeDb(db);
    return NextResponse.json(msg, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إرسال الرسالة" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { from, to } = await req.json();
    const db = readDb();
    let changed = false;
    db.messages = (db.messages || []).map((m) => {
      if (m.from === from && m.to === to && !m.read) {
        changed = true;
        return { ...m, read: true };
      }
      return m;
    });
    if (changed) writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
