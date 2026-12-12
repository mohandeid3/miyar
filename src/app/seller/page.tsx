"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Store, Plus, Trash2, Package } from "lucide-react";
import type { Product } from "@/lib/db";

export default function SellerDashboardPage() {
  const [sellerName, setSellerName] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("أسمدة ومغذيات");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [description, setDescription] = useState("");

  async function loadProducts() {
    const res = await fetch("/api/products");
    setProducts(await res.json());
  }

  useEffect(() => {
    loadProducts();
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) setSellerName(JSON.parse(saved).name || "");
    } catch {
      // ignore
    }
  }, []);

  const myProducts = products.filter(
    (p) => p.seller && sellerName && p.seller === sellerName
  );

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!sellerName || !name || !price) return;
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        price: Number(price),
        unit: unit || "قطعة",
        description,
        seller: sellerName,
      }),
    });
    setName("");
    setPrice("");
    setUnit("");
    setDescription("");
    loadProducts();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    loadProducts();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-8">
        {!sellerName ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#E5E0D5] bg-white p-8 text-center">
            <Store className="mx-auto h-12 w-12 text-[#25361B]" />
            <h1 className="mt-4 text-xl font-extrabold text-[#181D16]">
              بوابة التجار والبائعين — معيار
            </h1>
            <p className="mt-2 text-sm text-[#5B6356]">
              سجّل دخولك أولاً لفتح متجرك وإضافة منتجاتك للبيع على المنصة.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-block rounded-xl bg-[#25361B] px-6 py-2.5 text-sm font-bold text-[#F6F4EE]"
            >
              تسجيل الدخول
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#25361B] text-[#F6F4EE]">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                    متجر التاجر: {sellerName}
                  </h1>
                  <p className="text-sm text-[#5B6356]">
                    أضف منتجاتك الخاصة واعرضها مباشرة في سوق معيار
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E0D5] bg-white px-5 py-3 text-center">
                <span className="text-xs text-[#5B6356]">منتجاتك المعروضة</span>
                <p className="text-2xl font-extrabold text-[#25361B]">
                  {myProducts.length}
                </p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleAdd}
                className="h-fit space-y-3 rounded-2xl border border-[#E5E0D5] bg-white p-6 lg:col-span-4"
              >
                <h2 className="text-base font-extrabold text-[#181D16]">
                  إضافة منتج لمتجرك
                </h2>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اسم المنتج"
                  className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
                >
                  <option value="أسمدة ومغذيات">أسمدة ومغذيات</option>
                  <option value="بذور خضروات">بذور خضروات</option>
                  <option value="مبيدات ومكافحة آفات">مبيدات ومكافحة آفات</option>
                  <option value="أدوات ورشاشات ومعدات">
                    أدوات ورشاشات ومعدات
                  </option>
                  <option value="أنظمة ري">أنظمة ري</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="السعر (ج.م)"
                    className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="الوحدة"
                    className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف المنتج..."
                  className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25361B] py-3 text-sm font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
                >
                  <Plus className="h-4 w-4" />
                  <span>نشر في السوق</span>
                </button>
              </form>

              <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 lg:col-span-8">
                <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-[#181D16]">
                  <Package className="h-5 w-5 text-[#25361B]" />
                  <span>منتجاتي ({myProducts.length})</span>
                </h2>
                {myProducts.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#5B6356]">
                    لم تضف أي منتجات بعد — أضف أول منتج من النموذج الجانبي!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {myProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/40 p-4"
                      >
                        <div>
                          <span className="rounded bg-[#EAE5DA] px-2 py-0.5 text-[11px] font-bold text-[#25361B]">
                            {p.category}
                          </span>
                          <h3 className="mt-1 font-bold text-[#181D16]">
                            {p.name}
                          </h3>
                          <p className="text-xs text-[#5B6356]">
                            {p.price} ج.م • {p.unit}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
