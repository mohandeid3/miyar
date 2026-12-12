import { NextResponse } from "next/server";
import { readDb, writeDb, UserAccount } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name")?.trim();
  const db = readDb();
  const users = db.users || [];

  if (name) {
    const found = users.find((u) => u.name.trim() === name);
    if (!found) {
      return NextResponse.json({ user: null });
    }
    const { password: _p, ...safe } = found;
    return NextResponse.json({ user: safe });
  }

  return NextResponse.json(
    users.map(({ password: _p, ...safe }) => safe)
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mode, name, phone, password, governorate, role, avatar, bio } = body;
    const db = readDb();
    const users = db.users || [];
    const cleanPhone = String(phone || "").trim();

    if (mode === "register") {
      if (!name || !cleanPhone || !password) {
        return NextResponse.json(
          { error: "الاسم ورقم الموبايل وكلمة المرور مطلوبون" },
          { status: 400 }
        );
      }
      if (users.some((u) => u.phone === cleanPhone)) {
        return NextResponse.json(
          { error: "رقم الموبايل مسجل بالفعل، جرّب تسجيل الدخول" },
          { status: 409 }
        );
      }
      const newUser: UserAccount = {
        id: Date.now(),
        name: String(name).trim(),
        phone: cleanPhone,
        password: String(password),
        governorate: String(governorate || "الشرقية"),
        role: String(role || "مزارع"),
        avatar: avatar ? String(avatar) : undefined,
        bio: bio ? String(bio) : "",
        followers: [],
        following: [],
        createdAt: new Date().toLocaleDateString("ar-EG"),
      };
      db.users = [newUser, ...users];
      writeDb(db);
      const { password: _p, ...safeUser } = newUser;
      return NextResponse.json({ user: safeUser }, { status: 201 });
    }

    const found = users.find(
      (u) => u.phone === cleanPhone && u.password === String(password || "")
    );
    if (!found) {
      return NextResponse.json(
        { error: "رقم الموبايل أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }
    const { password: _p, ...safeUser } = found;
    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json({ error: "حدث خطأ في الطلب" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    const users = db.users || [];

    // Follow / Unfollow action
    if (body.action === "toggleFollow") {
      const targetName = String(body.targetName || "").trim();
      const followerName = String(body.followerName || "").trim();
      if (!targetName || !followerName || targetName === followerName) {
        return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
      }

      let isFollowingNow = false;
      db.users = users.map((u) => {
        if (u.name.trim() === targetName) {
          const list = u.followers || [];
          if (list.includes(followerName)) {
            isFollowingNow = false;
            return { ...u, followers: list.filter((x) => x !== followerName) };
          } else {
            isFollowingNow = true;
            return { ...u, followers: [...list, followerName] };
          }
        }
        if (u.name.trim() === followerName) {
          const list = u.following || [];
          if (list.includes(targetName)) {
            return { ...u, following: list.filter((x) => x !== targetName) };
          } else {
            return { ...u, following: [...list, targetName] };
          }
        }
        return u;
      });
      writeDb(db);
      return NextResponse.json({ ok: true, isFollowing: isFollowingNow });
    }

    const id = Number(body.id);
    let updatedUser: UserAccount | null = null;

    db.users = users.map((u) => {
      if (u.id !== id) return u;
      updatedUser = {
        ...u,
        name: body.name !== undefined ? String(body.name).trim() : u.name,
        governorate:
          body.governorate !== undefined
            ? String(body.governorate)
            : u.governorate,
        role: body.role !== undefined ? String(body.role) : u.role,
        bio: body.bio !== undefined ? String(body.bio) : u.bio,
        avatar: body.avatar !== undefined ? String(body.avatar) : u.avatar,
        cover: body.cover !== undefined ? String(body.cover) : u.cover,
      };
      return updatedUser;
    });

    if (!updatedUser) {
      return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
    }

    writeDb(db);
    const { password: _p, ...safeUser } = updatedUser as UserAccount;
    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الحساب" }, { status: 400 });
  }
}
