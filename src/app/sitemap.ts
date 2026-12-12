import type { MetadataRoute } from "next";
import { readDb } from "@/lib/db";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miyar.store";

export default function sitemap(): MetadataRoute.Sitemap {
  const db = readDb();
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/store`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/community`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/reels`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/articles`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/groups`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/calculator`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/weather`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE_URL}/expert`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];

  const productPages: MetadataRoute.Sitemap = (db.products || []).map((p) => ({
    url: `${SITE_URL}/store/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...productPages];
}
