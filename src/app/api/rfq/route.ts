import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productName, quantity, customerName, phone, governorate, notes } = body;
    if (!productName || !phone || !quantity) {
      return NextResponse.json(
        { error: "المنتج والكمية ورقم الهاتف مطلوبة" },
        { status: 400 }
      );
    }
    const db = readDb();
    const rfqCustomer = {
      id: Date.now(),
      name: String(customerName || "طلب عرض سعر جملة"),
      phone: String(phone),
      governorate: String(governorate || "مصر"),
      address: String(body.address || governorate || "مصر"),
      crop: "جملة / RFQ",
      farmArea: `${quantity} وحدة`,
      stage: "مهتم بعرض" as const,
      notes: `طلب عرض سعر لمنتج: ${productName} | الكمية: ${quantity}${notes ? ` | ملاحظات: ${notes}` : ""}`,
      nextFollowUp: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toLocaleDateString("ar-EG"),
    };
    db.customers = [rfqCustomer, ...(db.customers || [])];
    writeDb(db);
    return NextResponse.json({ ok: true, id: rfqCustomer.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "تعذر إرسال طلب عرض السعر" }, { status: 400 });
  }
}
