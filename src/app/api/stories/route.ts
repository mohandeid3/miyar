import { NextResponse } from "next/server";
import { readDb, writeDb, Story } from "@/lib/db";

const DEFAULT_STORIES: Story[] = [
  {
    id: 1,
    author: "معيار الرسمية",
    image: "/brand/hero-farm.jpg",
    caption: "موسم جديد سعيد لكل مزارعي مصر — عروض التقاوي والأسمدة متاحة الآن في المتجر.",
    createdAt: "منذ ساعة",
    expiresAt: Date.now() + 86400000,
  },
  {
    id: 2,
    author: "م. طارق السعيد",
    image: "/articles/growing-tomatoes-from-seed.jpg",
    caption: "بداية تزهير ممتازة في صوب الطماطم بعد برنامج التسميد المتوازن.",
    createdAt: "منذ 3 ساعات",
    expiresAt: Date.now() + 86400000,
  },
];

export async function GET() {
  const db = readDb();
  const now = Date.now();
  const active = (db.stories || []).filter((s) => s.expiresAt > now);
  return NextResponse.json([...active, ...DEFAULT_STORIES]);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.author || !body.image) {
      return NextResponse.json({ error: "الصورة مطلوبة" }, { status: 400 });
    }
    const db = readDb();
    const newStory: Story = {
      id: Date.now(),
      author: String(body.author),
      authorAvatar: body.authorAvatar ? String(body.authorAvatar) : undefined,
      image: String(body.image),
      caption: body.caption ? String(body.caption) : "",
      createdAt: "الآن",
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };
    db.stories = [newStory, ...(db.stories || [])];
    writeDb(db);
    return NextResponse.json(newStory, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر نشر القصة" }, { status: 400 });
  }
}
