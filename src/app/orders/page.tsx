"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Search, PackageCheck } from "lucide-react";
import type { Order } from "@/lib/db";

export default function OrdersPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    const res = await fetch("/api/orders");
    const allOrders: Order[] = await res.json();
    const q = query.trim();
    const matched = allOrders.filter(
      (o) => String(o.id) === q || o.phone.includes(q)
    );
    setOrders(matched);
    setSearched(true);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#3B4D2B] text-[#F5F2EB]">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F241D]">
              تتبع طلبك — معيار
            </h1>
            <p className="text-sm text-[#5C6454]">
              أدخل رقم الطلب أو رقم الموبايل لمعرفة حالة الشحنة
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="رقم الطلب (مثال: 123456) أو رقم الموبايل"
            className="flex-1 rounded-lg border border-[#C9C2B2] bg-white px-4 py-3 text-sm focus:border-[#3B4D2B] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B4D2B] px-5 py-3 text-sm font-bold text-[#F5F2EB] hover:bg-[#2E3D21]"
          >
            <Search className="h-4 w-4" />
            <span>بحث</span>
          </button>
        </form>

        {searched && (
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E2DDD2] bg-white p-8 text-center text-sm text-[#5C6454]">
                لم يتم العثور على طلبات مطابقة لهذا الرقم.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#E2DDD2] bg-white p-5"
                >
                  <div className="flex items-center justify-between border-b border-[#E2DDD2] pb-3">
                    <div>
                      <span className="text-base font-extrabold text-[#3B4D2B]">
                        طلب #{order.id}
                      </span>
                      <p className="text-xs text-[#5C6454]">
                        {order.createdAt} — {order.governorate}
                      </p>
                    </div>
                    <span className="rounded-md bg-[#EAE5DA] px-3 py-1 text-xs font-bold text-[#3B4D2B]">
                      {order.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-[#F5F2EB] px-2.5 py-1 text-xs text-[#1F241D]"
                      >
                        {item.name} × {item.qty}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#1F241D]">
                    الإجمالي: {order.total} ج.م
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
