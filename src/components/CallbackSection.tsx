"use client";

import { useState } from "react";
import { PhoneCall, CheckCircle2 } from "lucide-react";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";

export function CallbackSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [crop, setCrop] = useState("القمح");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          governorate,
          crop,
          stage: "عميل محتمل",
          notes: "طلب معاودة اتصال من الصفحة الرئيسية",
        }),
      });
      setSent(true);
      setName("");
      setPhone("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-[#141A0F] py-20 text-[#F4F0E8]">
      <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-6 sm:px-10 lg:grid-cols-12 lg:px-14">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E69D36]">
            <span className="h-0.5 w-6 bg-[#E69D36]" />
            <span>تواصل سريع مع فريق المبيعات والمهندسين</span>
          </div>
          <h2 className="mt-3 text-3xl font-bold leading-snug sm:text-4xl">
            طلب معاودة الاتصال
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#C9C2B2]">
            اترك رقمك واسم محصولك، وسيتصل بك مهندس زراعي من فريق معيار لتقديم
            أفضل عرض سعر وتوصية لمزرعتك.
          </p>
          <div className="mt-6 flex items-center gap-3 text-sm font-bold text-[#E69D36]">
            <PhoneCall className="h-5 w-5" />
            <span>الرد خلال 30 دقيقة في مواعيد العمل</span>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="rounded-2xl border border-[#E69D36]/40 bg-white/5 p-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#E69D36]" />
              <p className="mt-3 text-lg font-bold text-white">
                تم استلام طلبك بنجاح!
              </p>
              <p className="mt-1 text-xs text-[#C9C2B2]">
                سيتواصل معك فريق معيار قريباً (تم تسجيله في نظام العملاء).
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم بالكامل"
                className="rounded-xl bg-white px-4 py-3 text-sm text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="رقم الموبايل"
                className="rounded-xl bg-white px-4 py-3 text-sm text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none"
              />
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="rounded-xl bg-white px-4 py-3 text-sm text-[#1D221A] focus:outline-none"
              >
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="المحصول (مثال: طماطم، قمح)"
                className="rounded-xl bg-white px-4 py-3 text-sm text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#E69D36] py-3.5 text-sm font-extrabold text-[#1D221A] transition hover:bg-[#d68d28] disabled:opacity-50 sm:col-span-2"
              >
                {loading ? "جاري الإرسال..." : "اطلب اتصالاً الآن"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
