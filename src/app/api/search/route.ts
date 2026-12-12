import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const type = searchParams.get("type") || "all";

  const db = readDb();
  if (!q) {
    return NextResponse.json({ products: [], posts: [], users: [], reels: [] });
  }

  const products =
    type === "all" || type === "products"
      ? (db.products || [])
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              (p.description || "").toLowerCase().includes(q)
          )
          .slice(0, 20)
      : [];

  const posts =
    type === "all" || type === "posts"
      ? (db.posts || [])
          .filter(
            (p) =>
              (p.content || "").toLowerCase().includes(q) ||
              (p.author || "").toLowerCase().includes(q) ||
              (p.crop || "").toLowerCase().includes(q)
          )
          .slice(0, 20)
      : [];

  const users =
    type === "all" || type === "users"
      ? (db.users || [])
          .filter(
            (u) =>
              u.name.toLowerCase().includes(q) ||
              (u.role || "").toLowerCase().includes(q) ||
              (u.governorate || "").toLowerCase().includes(q)
          )
          .map(({ password: _p, ...safe }) => safe)
          .slice(0, 20)
      : [];

  const reels =
    type === "all" || type === "reels"
      ? (db.reels || [])
          .filter(
            (r) =>
              r.caption.toLowerCase().includes(q) ||
              r.author.toLowerCase().includes(q) ||
              r.crop.toLowerCase().includes(q)
          )
          .slice(0, 20)
      : [];

  return NextResponse.json({ products, posts, users, reels });
}
