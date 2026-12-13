"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Truck,
  ArrowRight,
  ShieldCheck,
  Banknote,
} from "lucide-react";
import type { Product } from "@/lib/db";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";

const FREE_SHIPPING_THRESHOLD = 500;

export default function CartPage() {
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [address, setAddress] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("maasara_cart");
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedUser = localStorage.getItem("maasara_user");
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u.name) setCustomerName((prev) => prev || u.name);
        if (u.phone) setPhone((prev) => prev || u.phone);
        if (u.governorate) setGovernorate(u.governorate);
        if (u.address) setAddress((prev) => prev || u.address);
      }
    } catch {
      // ignore
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("maasara_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, loaded]);

  function updateQty(id: number, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  function removeItem(id: number) {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  }

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const freeShippingPct = Math.min(
    100,
    Math.round((total / FREE_SHIPPING_THRESHOLD) * 100)
  );

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          governorate,
          address,
          items: cart.map((c) => ({
            productId: c.product.id,
            name: c.product.name,
            price: c.product.price,
            qty: c.qty,
          })),
          total,
        }),
      });
      const data = await res.json();
      setOrderId(data.id);
      setCart([]);
      localStorage.setItem("maasara_cart", "[]");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#181D16] sm:text-3xl">
              عربة التسوق ({totalItems})
            </h1>
            <p className="mt-1 text-xs font-medium text-[#5B6356]">
              راجع منتجاتك وأكمل الطلب مباشرة — الدفع عند الاستلام
            </p>
          </div>
          <Link
            href="/store"
            className="ui-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للمتجر</span>
          </Link>
        </div>

        {orderId ? (
          <div className="ui-card mx-auto max-w-lg p-8 text-center">
            <CheckCircle className="mx-auto h-14 w-14 text-emerald-600" />
            <h2 className="mt-4 text-xl font-extrabold text-[#181D16]">
              تم تسجيل طلبك بنجاح!
            </h2>
            <p className="mt-2 text-sm font-bold text-[#5B6356]">
              رقم الطلب: <span className="text-[#25361B]">#{orderId}</span> —
              سيتواصل معك فريق معيار لتأكيد الشحن خلال ساعات.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/store" className="ui-btn-primary px-6 py-3 text-xs">
                متابعة التسوق
              </Link>
              <Link href="/orders" className="ui-btn-secondary px-6 py-3 text-xs">
                تتبع طلباتي
              </Link>
            </div>
          </div>
        ) : !loaded ? (
          <div className="ui-card h-64 animate-pulse" />
        ) : cart.length === 0 ? (
          <div className="ui-card flex flex-col items-center justify-center py-16 text-center">
            <ShoppingCart className="h-12 w-12 text-[#C9C2B2]" />
            <h2 className="mt-4 text-lg font-extrabold text-[#181D16]">
              عربة التسوق فارغة حالياً
            </h2>
            <p className="mt-1 text-xs text-[#5B6356]">
              تصفح أكثر من 400 منتج زراعي معتمد وأضف احتياجاتك إلى السلة.
            </p>
            <Link href="/store" className="ui-btn-primary mt-5 px-6 py-3 text-xs">
              تصفح المتجر الآن
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Cart Items (7 cols) */}
            <section className="space-y-4 lg:col-span-7">
              {/* Free Shipping Progress */}
              <div className="ui-card p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#181D16]">
                  <Truck className="h-4 w-4 text-[#25361B]" />
                  {freeShippingRemaining > 0 ? (
                    <span>
                      أضف منتجات بقيمة{" "}
                      <strong className="text-[#25361B]">
                        {freeShippingRemaining} ج.م
                      </strong>{" "}
                      للحصول على شحن مجاني!
                    </span>
                  ) : (
                    <span className="text-emerald-700">
                      مبروك! حصلت على شحن مجاني لطلبك.
                    </span>
                  )}
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE5DA]">
                  <div
                    className="h-full rounded-full bg-[#25361B] transition-all"
                    style={{ width: `${freeShippingPct}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="ui-card divide-y divide-[#F0ECE2]">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-4 p-4 sm:p-5"
                  >
                    <Link
                      href={`/store/${item.product.slug}`}
                      className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F6F4EE] p-1.5"
                    >
                      <img
                        src={
                          item.product.sku
                            ? `/packets/${item.product.sku}-front.png`
                            : `/images/${item.product.image_filename}`
                        }
                        alt={item.product.name}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/store/${item.product.slug}`}
                        className="line-clamp-1 text-sm font-extrabold text-[#181D16] hover:text-[#25361B]"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-bold text-[#7A8275]">
                        {item.product.unit} • {item.product.price} ج.م / قطعة
                      </p>
                      <p className="mt-1.5 text-sm font-extrabold text-[#25361B]">
                        {item.product.price * item.qty} ج.م
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE] p-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, -1)}
                          className="rounded-lg p-1.5 hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-extrabold">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, 1)}
                          className="rounded-lg p-1.5 hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        title="حذف"
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Checkout Summary (5 cols) */}
            <aside className="lg:col-span-5">
              <form onSubmit={handleCheckout} className="ui-card sticky top-24 p-6">
                <h2 className="border-b border-[#F0ECE2] pb-3 text-base font-extrabold text-[#181D16]">
                  إتمام الطلب (الدفع عند الاستلام)
                </h2>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#181D16]">
                      الاسم بالكامل
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="أدخل اسمك ثلاثي"
                      className="ui-input block w-full px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#181D16]">
                      رقم الموبايل
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                      className="ui-input block w-full px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#181D16]">
                      المحافظة
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="ui-input block w-full px-3.5 py-2.5 text-xs"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#181D16]">
                      العنوان بالتفصيل
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="القرية / المركز / أقرب علامة مميزة"
                      className="ui-input block w-full px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#F0ECE2] pt-4 text-xs">
                  <div className="flex justify-between font-bold text-[#5B6356]">
                    <span>عدد المنتجات</span>
                    <span>{totalItems}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#181D16]">
                    <span>الإجمالي المستحق</span>
                    <span className="text-[#25361B]">{total} ج.م</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-btn-primary mt-5 w-full py-3.5 text-sm disabled:opacity-50"
                >
                  {submitting
                    ? "جاري تأكيد الطلب..."
                    : `تأكيد الطلب الآن — ${total} ج.م`}
                </button>

                <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-bold text-[#5B6356]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#25361B]" />
                    منتجات أصلية
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Banknote className="h-3.5 w-3.5 text-[#25361B]" />
                    الدفع عند الاستلام
                  </span>
                </div>
              </form>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
