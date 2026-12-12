import { NextResponse } from "next/server";
import { readDb, writeDb, Order } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.orders);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    const newOrder: Order = {
      id: Math.floor(100000 + Math.random() * 900000),
      customerName: String(body.customerName || ""),
      phone: String(body.phone || ""),
      governorate: String(body.governorate || ""),
      address: String(body.address || ""),
      items: Array.isArray(body.items) ? body.items : [],
      total: Number(body.total || 0),
      status: "جديد",
      createdAt: new Date().toLocaleDateString("ar-EG"),
    };
    db.orders.unshift(newOrder);
    writeDb(db);
    return NextResponse.json(newOrder, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الطلب" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    const db = readDb();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status } : o));
    writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الحالة" }, { status: 400 });
  }
}
