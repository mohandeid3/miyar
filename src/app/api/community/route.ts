import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.posts);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    const images: string[] = Array.isArray(body.images)
      ? body.images.map(String)
      : body.image
      ? [String(body.image)]
      : [];

    const newPost = {
      id: Date.now(),
      author: String(body.author || "مزارع"),
      authorAvatar: body.authorAvatar ? String(body.authorAvatar) : undefined,
      role: String(body.role || "عضو في مجتمع معيار"),
      crop: String(body.crop || "عام"),
      title: String(body.title || ""),
      content: String(body.content || ""),
      image: images[0],
      images,
      likes: 0,
      reactions: { like: 0, helpful: 0, love: 0 },
      taggedProduct: body.taggedProduct || undefined,
      reported: false,
      sharedFrom: body.sharedFrom || undefined,
      replies: [],
      timestamp: Date.now(),
      createdAt: new Date().toLocaleTimeString("ar-EG", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    db.posts.unshift(newPost);
    writeDb(db);
    return NextResponse.json(newPost, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر نشر المشاركة" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { postId, action, reactionType, author, text } = body;
    const db = readDb();

    if (action === "report") {
      db.posts = db.posts.map((p) =>
        p.id === postId ? { ...p, reported: true } : p
      );
      writeDb(db);
      return NextResponse.json({ ok: true });
    }

    if (action === "like" || action === "react") {
      const key: "like" | "helpful" | "love" =
        reactionType === "helpful" || reactionType === "love"
          ? reactionType
          : "like";
      const prevKey: "like" | "helpful" | "love" | null =
        body.prevReaction === "like" ||
        body.prevReaction === "helpful" ||
        body.prevReaction === "love"
          ? body.prevReaction
          : null;

      db.posts = db.posts.map((p) => {
        if (p.id !== postId) return p;
        const current = p.reactions || {
          like: p.likes || 0,
          helpful: 0,
          love: 0,
        };
        const updated = { ...current };
        if (prevKey) {
          updated[prevKey] = Math.max(0, (updated[prevKey] || 0) - 1);
        }
        if (prevKey !== key) {
          updated[key] = (updated[key] || 0) + 1;
        }
        return {
          ...p,
          likes: updated.like + updated.helpful + updated.love,
          reactions: updated,
        };
      });
      writeDb(db);
      return NextResponse.json({ ok: true });
    }

    db.posts = db.posts.map((p) =>
      p.id === postId
        ? {
            ...p,
            replies: [
              ...p.replies,
              {
                id: Date.now(),
                author: String(author || "مهندس / مزارع"),
                authorAvatar: body.authorAvatar
                  ? String(body.authorAvatar)
                  : undefined,
                text: String(text || ""),
                createdAt: "الآن",
              },
            ],
          }
        : p
    );
    writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر التحديث" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const db = readDb();
  db.posts = db.posts.filter((p) => p.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
