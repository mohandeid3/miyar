import { NextResponse } from "next/server";
import { getAllArticles, getArticleBySlug } from "@/lib/articles";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const article = getArticleBySlug(slug);
    if (!article) {
      return NextResponse.json({ error: "المقال غير موجود" }, { status: 404 });
    }
    const skus = (article.catalog_skus || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const db = readDb();
    const relatedProducts = db.products.filter(
      (p) => p.sku && skus.includes(p.sku)
    );
    return NextResponse.json({ article, relatedProducts });
  }

  const articles = getAllArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    meta_description: a.meta_description,
    topic_group_ar: a.topic_group_ar,
    catalog_category: a.catalog_category,
    reading_time_min: a.reading_time_min,
    image_filename: a.image_filename,
  }));

  return NextResponse.json(articles);
}
