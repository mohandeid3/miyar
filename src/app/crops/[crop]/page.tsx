"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  Sprout,
  AlertTriangle,
  ShoppingBag,
  MessageSquare,
  Film,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { Product, CommunityPost, Reel } from "@/lib/db";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";

const CROPS = ["القمح", "الطماطم", "الفراولة", "البطاطس", "الموالح"];
const GROWTH_STAGES = ["شتلة / إنبات", "نمو خضري", "تزهير", "عقد وإثمار", "نضج وحصاد"];

function CropHubContent() {
  const params = useParams<{ crop: string }>();
  const cropName = decodeURIComponent(params.crop || "القمح");

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [showReportForm, setShowReportForm] = useState(false);

  // Structured Crop Problem Report state
  const [stage, setStage] = useState(GROWTH_STAGES[1]);
  const [governorate, setGovernorate] = useState("الشرقية");
  const [symptoms, setSymptoms] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadHub() {
    const [pRes, prodRes, rRes] = await Promise.all([
      fetch("/api/community"),
      fetch("/api/products"),
      fetch("/api/reels"),
    ]);
    if (pRes.ok) {
      const allPosts: CommunityPost[] = await pRes.json();
      setPosts(
        allPosts.filter(
          (p) =>
            p.crop === cropName ||
            (p.content || "").includes(cropName)
        )
      );
    }
    if (prodRes.ok) {
      const allProds: Product[] = await prodRes.json();
      setProducts(
        allProds
          .filter(
            (p) =>
              p.name.includes(cropName) ||
              (p.description || "").includes(cropName) ||
              p.category.includes("أسمدة")
          )
          .slice(0, 6)
      );
    }
    if (rRes.ok) {
      const allReels: Reel[] = await rRes.json();
      setReels(allReels.filter((r) => r.crop === cropName || r.caption.includes(cropName)));
    }
  }

  useEffect(() => {
    loadHub();
  }, [cropName]);

  async function handleSubmitProblem(e: React.FormEvent) {
    e.preventDefault();
    if (!symptoms.trim()) return;
    setSubmitting(true);
    try {
      let author = "مزارع في معيار";
      try {
        const saved = localStorage.getItem("maasara_user");
        if (saved) author = JSON.parse(saved).name || author;
      } catch {
        // ignore
      }
      await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author,
          role: "تقرير مشكلة محصول",
          crop: cropName,
          title: `مشكلة محصول: ${cropName} (${stage} — ${governorate})`,
          content: `المرحلة: ${stage}\nالمحافظة: ${governorate}\nالأعراض: ${symptoms.trim()}`,
        }),
      });
      setSymptoms("");
      setShowReportForm(false);
      loadHub();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F0E8] text-[#1D221A]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {/* Crop Switcher */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2E3D21] text-[#E69D36]">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#1D221A]">
                مركز محصول {cropName}
              </h1>
              <p className="text-xs text-[#5C6454]">
                كل المنشورات والأسئلة والفيديوهات والمنتجات المرتبطة بمحصول {cropName}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowReportForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2E3D21] px-4 py-2.5 text-xs font-bold text-[#F4F0E8] hover:bg-[#243019]"
          >
            <AlertTriangle className="h-4 w-4 text-[#E69D36]" />
            <span>تقرير مشكلة محصول</span>
          </button>
        </div>

        {/* Crop Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {CROPS.map((c) => (
            <Link
              key={c}
              href={`/crops/${encodeURIComponent(c)}`}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                c === cropName
                  ? "bg-[#2E3D21] text-[#F4F0E8]"
                  : "border border-[#E2DDD2] bg-white text-[#5C6454] hover:bg-[#EAE5DA]"
              }`}
            >
              {c}
            </Link>
          ))}
        </div>

        {/* Safety Safeguard Banner (P0 Compliance) */}
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#E69D36]/40 bg-[#FFF9ED] p-4 text-xs text-[#5C4315]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#C87D12]" />
          <p className="leading-relaxed">
            <strong>تنبيه السلامة الزراعية:</strong> التشخيصات وتوصيات المبيدات أو الجرعات المنشورة في المجتمع استرشادية فقط وتتطلب مراجعة مهندس زراعي مختص والالتزام الحرفي ببطاقة المنتج المعتمدة وفترة ما قبل الحصاد (PHI).
          </p>
        </div>

        {/* Structured Crop Problem Report Form */}
        {showReportForm && (
          <form
            onSubmit={handleSubmitProblem}
            className="mb-6 space-y-4 rounded-2xl border border-[#2E3D21]/30 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-extrabold text-[#1D221A]">
              نموذج الإبلاغ المنظم عن مشكلة في محصول {cropName}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-[#5C6454]">
                مرحلة النمو
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9C2B2] bg-[#F4F0E8]/50 px-3 py-2 text-sm text-[#1D221A]"
                >
                  {GROWTH_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5C6454]">
                المحافظة
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9C2B2] bg-[#F4F0E8]/50 px-3 py-2 text-sm text-[#1D221A]"
                >
                  {EGYPT_GOVERNORATES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              required
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="صف الأعراض الظاهرة (اصفرار، بقع، ذبول، آفات)، متى بدأت، وهل تنتشر في الأرض كلها أم بقع محددة..."
              className="w-full rounded-xl border border-[#C9C2B2] p-3 text-sm focus:border-[#2E3D21] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportForm(false)}
                className="rounded-xl border border-[#E2DDD2] px-4 py-2 text-xs font-bold text-[#5C6454]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E3D21] px-5 py-2 text-xs font-bold text-[#F4F0E8] hover:bg-[#243019] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "جاري النشر..." : "نشر التقرير للمهندسين"}</span>
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Posts & Q&A */}
          <div className="space-y-4 lg:col-span-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <MessageSquare className="h-5 w-5 text-[#2E3D21]" />
              <span>مناقشات وتقارير {cropName} ({posts.length})</span>
            </h2>
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-[#E2DDD2] bg-white p-6 text-center text-sm text-[#5C6454]">
                لا توجد منشورات بعد لهذا المحصول. كن أول من يشارك تجربة أو تقرير مشكلة!
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs text-[#5C6454]">
                    <span className="font-extrabold text-[#1D221A]">
                      {post.author}
                    </span>
                    <span>{post.createdAt}</span>
                  </div>
                  {post.title && (
                    <p className="mt-1 text-xs font-extrabold text-[#2E3D21]">
                      {post.title}
                    </p>
                  )}
                  <p className="mt-2 whitespace-pre-line text-sm text-[#1D221A]">
                    {post.content}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Related Products & Reels */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <ShoppingBag className="h-5 w-5 text-[#2E3D21]" />
                <span>منتجات مقترحة لـ {cropName}</span>
              </h2>
              <div className="space-y-3">
                {products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/store/${p.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[#EFEAE0] p-2.5 hover:bg-[#F4F0E8]"
                  >
                    <img
                      src={
                        p.sku
                          ? `/packets/${p.sku}-front.png`
                          : `/images/${p.image_filename}`
                      }
                      alt={p.name}
                      className="h-12 w-12 rounded-lg bg-[#F4F0E8] object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold">{p.name}</p>
                      <p className="text-xs font-bold text-[#2E3D21]">
                        {p.price} ج.م
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {reels.length > 0 && (
              <div className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
                <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                  <Film className="h-5 w-5 text-[#2E3D21]" />
                  <span>فيديوهات ريلز ({reels.length})</span>
                </h2>
                <div className="space-y-2">
                  {reels.map((r) => (
                    <Link
                      key={r.id}
                      href="/reels"
                      className="block rounded-xl border border-[#EFEAE0] p-3 text-xs font-bold hover:bg-[#F4F0E8]"
                    >
                      {r.caption}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CropHubPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F0E8]" />}>
      <CropHubContent />
    </Suspense>
  );
}
