import fs from "fs";
import path from "path";

export interface Article {
  slug: string;
  title: string;
  meta_title: string;
  meta_description: string;
  topic_group_ar: string;
  catalog_category: string;
  catalog_skus: string;
  reading_time_min: number;
  image_filename: string;
  body_html: string;
}

const ARTICLES_PATH = path.join(process.cwd(), "miyar-articles", "articles.json");

export function getAllArticles(): Article[] {
  try {
    if (!fs.existsSync(ARTICLES_PATH)) return [];
    const raw = JSON.parse(fs.readFileSync(ARTICLES_PATH, "utf-8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function getArticleBySlug(slug: string): Article | null {
  const articles = getAllArticles();
  const found = articles.find((a) => a.slug === slug);
  if (!found) return null;
  return {
    ...found,
    body_html: found.body_html.replace(/href="\/product\//g, 'href="/store/'),
  };
}
