import { NextResponse } from "next/server";
import { readDb, writeDb, Reel } from "@/lib/db";

const SAMPLE_REELS: Reel[] = [
  {
    id: 1,
    author: "م. طارق السعيد",
    crop: "الطماطم",
    caption: "نصيحة سريعة لزيادة العقد في الطماطم خلال فترة التزهير.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    likes: 24,
    createdAt: "منذ ساعتين",
  },
  {
    id: 2,
    author: "معيار الرسمية",
    crop: "أنظمة ري",
    caption: "تركيب شبكة الري بالتنقيط لتوفير 40% من المياه.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
    likes: 18,
    createdAt: "منذ 5 ساعات",
  },
];

function isVideoUrl(url?: string) {
  if (!url) return false;
  return url.startsWith("data:video/") || /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

export async function GET() {
  const db = readDb();
  const existingUrls = new Set((db.reels || []).map((r) => r.videoUrl));
  const videoPostsAsReels: Reel[] = [];

  for (const post of db.posts || []) {
    const media = [
      ...(post.images || []),
      ...(post.image ? [post.image] : []),
    ];
    const vid = media.find((m) => isVideoUrl(m));
    if (vid && !existingUrls.has(vid)) {
      existingUrls.add(vid);
      videoPostsAsReels.push({
        id: post.id,
        author: post.author,
        authorAvatar: post.authorAvatar,
        crop: post.crop || "عام",
        caption: post.content || "مقطع فيديو زراعي",
        videoUrl: vid,
        likes: post.likes || 0,
        createdAt: post.createdAt || "الآن",
      });
    }
  }

  return NextResponse.json([
    ...(db.reels || []),
    ...videoPostsAsReels,
    ...SAMPLE_REELS,
  ]);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.author || !body.videoUrl) {
      return NextResponse.json({ error: "رابط الفيديو مطلوب" }, { status: 400 });
    }
    const db = readDb();
    const newReel: Reel = {
      id: Date.now(),
      author: String(body.author),
      authorAvatar: body.authorAvatar ? String(body.authorAvatar) : undefined,
      crop: String(body.crop || "عام"),
      caption: String(body.caption || ""),
      videoUrl: String(body.videoUrl),
      likes: 0,
      createdAt: "الآن",
    };
    db.reels = [newReel, ...(db.reels || [])];
    writeDb(db);
    return NextResponse.json(newReel, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر نشر الفيديو" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, action, author, text } = body;
    const db = readDb();

    if (action === "comment" && text) {
      db.reels = (db.reels || []).map((r) =>
        r.id === id
          ? {
              ...r,
              comments: [
                ...(r.comments || []),
                {
                  id: Date.now(),
                  author: String(author || "عضو في معيار"),
                  text: String(text).trim(),
                  createdAt: "الآن",
                },
              ],
            }
          : r
      );
      writeDb(db);
      return NextResponse.json({ ok: true });
    }

    db.reels = (db.reels || []).map((r) =>
      r.id === id ? { ...r, likes: r.likes + 1 } : r
    );
    writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
