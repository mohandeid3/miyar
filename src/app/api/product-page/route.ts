import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface ProductRichPage {
  headline: string;
  subtitle: string;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  faqs: { q: string; a: string }[];
  cta: string;
}

let cachedPages: Record<string, ProductRichPage> | null = null;

function loadPages(): Record<string, ProductRichPage> {
  if (cachedPages) return cachedPages;
  try {
    const filePath = path.join(process.cwd(), "src", "data", "product-pages.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    cachedPages = JSON.parse(raw) as Record<string, ProductRichPage>;
    return cachedPages;
  } catch {
    return {};
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sku = (searchParams.get("sku") || "").trim().toUpperCase();
  if (!sku) {
    return NextResponse.json({ error: "Missing sku" }, { status: 400 });
  }
  const pages = loadPages();
  const data = pages[sku] || null;
  return NextResponse.json({ sku, data });
}
