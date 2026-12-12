import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "maasara_admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "maasara2026";

export async function GET() {
  const store = await cookies();
  const isAuthed = store.get(COOKIE_NAME)?.value === "1";
  return NextResponse.json({ authenticated: isAuthed });
}

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    if (String(password || "").trim() === ADMIN_PASSWORD) {
      const store = await cookies();
      store.set(COOKIE_NAME, "1", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      { error: "كلمة المرور غير صحيحة" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
}

export async function DELETE() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
