import { NextResponse } from "next/server";
import { readDb, writeDb, Review } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = Number(searchParams.get("productId"));
  const db = readDb();
  const reviews = (db.reviews || []).filter((r) => r.productId === productId);
  return NextResponse.json(reviews);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    if (!productId || !body.author || !body.comment) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }
    const db = readDb();
    const newReview: Review = {
      id: Date.now(),
      productId,
      author: String(body.author).trim(),
      rating,
      comment: String(body.comment).trim(),
      createdAt: new Date().toLocaleDateString("ar-EG"),
    };
    db.reviews = [newReview, ...(db.reviews || [])];
    writeDb(db);
    return NextResponse.json(newReview, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إضافة التقييم" }, { status: 400 });
  }
}
