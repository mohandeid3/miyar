import { NextResponse } from "next/server";
import { readDb, writeDb, Order } from "@/lib/db";
import { isSupabaseConfigured, supabaseFetch } from "@/lib/supabase";

interface SupabaseOrderRow {
  id: number;
  customer_name: string;
  phone: string;
  governorate: string;
  address: string;
  items: Order["items"];
  total: number;
  status: Order["status"];
  created_at: string;
}

function mapRow(r: SupabaseOrderRow): Order {
  return {
    id: r.id,
    customerName: r.customer_name,
    phone: r.phone,
    governorate: r.governorate,
    address: r.address,
    items: Array.isArray(r.items) ? r.items : [],
    total: Number(r.total || 0),
    status: r.status || "جديد",
    createdAt: r.created_at,
  };
}

export async function GET() {
  if (isSupabaseConfigured()) {
    try {
      const res = await supabaseFetch("miyar_orders?select=*&order=id.desc", {
        cache: "no-store",
      });
      if (res.ok) {
        const rows = (await res.json()) as SupabaseOrderRow[];
        return NextResponse.json(rows.map(mapRow));
      }
    } catch {
      // fallback to local db
    }
  }
  const db = readDb();
  return NextResponse.json(db.orders);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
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

    if (isSupabaseConfigured()) {
      try {
        const res = await supabaseFetch("miyar_orders", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            id: newOrder.id,
            customer_name: newOrder.customerName,
            phone: newOrder.phone,
            governorate: newOrder.governorate,
            address: newOrder.address,
            items: newOrder.items,
            total: newOrder.total,
            status: newOrder.status,
            created_at: newOrder.createdAt,
          }),
        });
        if (res.ok) {
          const rows = (await res.json()) as SupabaseOrderRow[];
          if (rows[0]) return NextResponse.json(mapRow(rows[0]), { status: 201 });
        }
      } catch {
        // fallback below
      }
    }

    const db = readDb();
    db.orders.unshift(newOrder);
    // Auto-sync buyer to CRM customers
    if (newOrder.phone) {
      const existing = (db.customers || []).find(
        (c) => c.phone === newOrder.phone
      );
      if (!existing) {
        db.customers = db.customers || [];
        db.customers.unshift({
          id: Date.now(),
          name: newOrder.customerName || "عميل متجر",
          phone: newOrder.phone,
          governorate: newOrder.governorate || "غير محدد",
          address: newOrder.address || "",
          crop: newOrder.items[0]?.name || "طلب متجر",
          farmArea: "",
          stage: "عميل فعلي",
          nextFollowUp: "",
          notes: `طلب رقم #${newOrder.id} بقيمة ${newOrder.total} ج.م`,
          createdAt: newOrder.createdAt,
        });
      }
    }
    writeDb(db);
    return NextResponse.json(newOrder, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الطلب" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();

    if (isSupabaseConfigured()) {
      try {
        const res = await supabaseFetch(`miyar_orders?id=eq.${Number(id)}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
        if (res.ok) {
          return NextResponse.json({ ok: true });
        }
      } catch {
        // fallback below
      }
    }

    const db = readDb();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status } : o));
    writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "تعذر تحديث الحالة" }, { status: 400 });
  }
}
