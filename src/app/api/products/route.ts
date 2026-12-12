import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.products);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    const id = Date.now();
    const newProduct = {
      id,
      slug: String(body.slug || `product-${id}`),
      name: String(body.name || ""),
      category: String(body.category || "أسمدة"),
      price: Number(body.price || 0),
      unit: String(body.unit || "قطعة"),
      description: String(body.description || ""),
      seller: body.seller ? String(body.seller) : "معيار الرسمية",
      stock: Number(body.stock ?? 50),
    };
    db.products.unshift(newProduct);
    writeDb(db);
    return NextResponse.json(newProduct, { status: 201 });
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    const db = readDb();
    db.products = db.products.map((p) =>
      p.id === id
        ? {
            ...p,
            name: body.name !== undefined ? String(body.name) : p.name,
            price: body.price !== undefined ? Number(body.price) : p.price,
            stock: body.stock !== undefined ? Number(body.stock) : p.stock,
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
  db.products = db.products.filter((p) => p.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
