import { NextResponse } from "next/server";
import { readDb, writeDb, Customer } from "@/lib/db";

export async function GET() {
  const db = readDb();
  const saved = db.customers || [];

  // Merge any order customers not yet in CRM
  const byPhone = new Map<string, Customer>();
  for (const c of saved) {
    byPhone.set(c.phone.trim(), c);
  }

  let changed = false;
  for (const o of db.orders) {
    const phone = o.phone.trim();
    if (phone && !byPhone.has(phone)) {
      const autoCustomer: Customer = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: o.customerName,
        phone,
        governorate: o.governorate,
        address: o.address,
        crop: "غير محدد",
        farmArea: "—",
        stage: "عميل فعلي",
        notes: `تمت إضافته تلقائياً من الطلب #${o.id}`,
        nextFollowUp: "",
        createdAt: o.createdAt,
      };
      byPhone.set(phone, autoCustomer);
      changed = true;
    }
  }

  const allCustomers = Array.from(byPhone.values());
  if (changed) {
    db.customers = allCustomers;
    writeDb(db);
  }

  return NextResponse.json(allCustomers);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    const customers = db.customers || [];
    const newCustomer: Customer = {
      id: Date.now(),
      name: String(body.name || ""),
      phone: String(body.phone || ""),
      governorate: String(body.governorate || "الشرقية"),
      address: String(body.address || ""),
      crop: String(body.crop || "القمح"),
      farmArea: String(body.farmArea || ""),
      stage: body.stage || "عميل محتمل",
      notes: String(body.notes || ""),
      nextFollowUp: String(body.nextFollowUp || ""),
      createdAt: new Date().toLocaleDateString("ar-EG"),
    };
    db.customers = [newCustomer, ...customers];
    writeDb(db);
    return NextResponse.json(newCustomer, { status: 201 });
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    const db = readDb();
    db.customers = (db.customers || []).map((c) =>
      c.id === id
        ? {
            ...c,
            stage: body.stage !== undefined ? body.stage : c.stage,
            notes: body.notes !== undefined ? String(body.notes) : c.notes,
            crop: body.crop !== undefined ? String(body.crop) : c.crop,
            farmArea:
              body.farmArea !== undefined ? String(body.farmArea) : c.farmArea,
            nextFollowUp:
              body.nextFollowUp !== undefined
                ? String(body.nextFollowUp)
                : c.nextFollowUp,
          }
        : c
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
  db.customers = (db.customers || []).filter((c) => c.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
