"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  ArrowRight,
  CheckCircle,
  ShieldCheck,
  Truck,
  Banknote,
  Plus,
  Minus,
  Star,
  ZoomIn,
  X,
  MessageSquare,
} from "lucide-react";
import type { Product, Review } from "@/lib/db";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";

export default function ProductLandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4EE]" />}>
      <ProductLandingContent />
    </Suspense>
  );
}

function ProductLandingContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [richPage, setRichPage] = useState<{
    headline: string;
    subtitle: string;
    description: string;
    highlights: string[];
    specs: { label: string; value: string }[];
    faqs: { q: string; a: string }[];
    cta: string;
  } | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [side, setSide] = useState<"front" | "back">("front");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<"overview" | "specs" | "faqs" | "shipping">(
    "overview"
  );

  // Order & RFQ state
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [address, setAddress] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);

  const [showRfq, setShowRfq] = useState(false);
  const [rfqQty, setRfqQty] = useState(20);
  const [rfqSent, setRfqSent] = useState(false);

  // Reviews state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revAuthor, setRevAuthor] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) {
        const u = JSON.parse(saved);
        if (u.name) {
          setCustomerName((prev) => prev || u.name);
          setRevAuthor((prev) => prev || u.name);
        }
        if (u.phone) setPhone((prev) => prev || u.phone);
        if (u.governorate) setGovernorate(u.governorate);
        if (u.address) setAddress((prev) => prev || u.address);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch("/api/products")
      .then((r) => r.json())
      .then((all: Product[]) => {
        const found =
          all.find((p) => p.slug === slug) ||
          all.find((p) => String(p.id) === slug) ||
          null;
        setProduct(found);
        if (found) {
          setRelated(
            all
              .filter((p) => p.category === found.category && p.id !== found.id)
              .slice(0, 4)
          );
          fetch(`/api/reviews?productId=${found.id}`)
            .then((r) => r.json())
            .then((revs) => {
              if (Array.isArray(revs)) setReviews(revs);
            })
            .catch(() => {});
          if (found.sku) {
            fetch(`/api/product-page?sku=${encodeURIComponent(found.sku)}`)
              .then((r) => r.json())
              .then((res) => {
                if (res?.data) setRichPage(res.data);
              })
              .catch(() => {});
          }
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const discountMultiplier = qty >= 10 ? 0.82 : qty >= 3 ? 0.9 : 1;
  const unitPrice = product ? Math.round(product.price * discountMultiplier) : 0;
  const totalPrice = unitPrice * qty;

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        ).toFixed(1)
      : null;

  async function handleQuickOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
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
          items: [
            {
              productId: product.id,
              name: product.name,
              price: unitPrice,
              qty,
            },
          ],
          total: totalPrice,
        }),
      });
      const data = await res.json();
      setOrderId(data.id);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRfqSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !phone.trim()) return;
    const res = await fetch("/api/rfq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productName: product.name,
        quantity: rfqQty,
        customerName: customerName || "عميل جملة",
        phone,
        governorate,
      }),
    });
    if (res.ok) setRfqSent(true);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !revAuthor.trim() || !revComment.trim()) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        author: revAuthor.trim(),
        rating: revRating,
        comment: revComment.trim(),
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setReviews((prev) => [created, ...prev]);
      setRevComment("");
      setShowReviewForm(false);
    }
  }

  const activeImage = product
    ? product.sku
      ? `/packets/${product.sku}-${side}.png`
      : `/images/${product.image_filename}`
    : "";

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE] text-[#181D16]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#5B6356]">
          <Link
            href="/store"
            className="inline-flex items-center gap-1 text-[#25361B] hover:underline"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>المتجر</span>
          </Link>
          {product && (
            <>
              <span>/</span>
              <span>{product.category}</span>
              <span>/</span>
              <span className="text-[#181D16]">{product.name}</span>
            </>
          )}
        </nav>

        {loading ? (
          <div className="ui-card p-16 text-center text-sm font-bold text-[#5B6356]">
            جاري تحميل تفاصيل المنتج...
          </div>
        ) : !product ? (
          <div className="ui-card p-16 text-center text-sm font-bold text-[#5B6356]">
            المنتج غير موجود.
          </div>
        ) : (
          <div className="space-y-10">
            {/* JSON-LD Structured Data */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Product",
                  name: product.name,
                  sku: product.sku,
                  description: product.description,
                  image: product.sku
                    ? `https://miyar.store/packets/${product.sku}-front.png`
                    : `https://miyar.store/images/${product.image_filename}`,
                  offers: {
                    "@type": "Offer",
                    price: String(product.price),
                    priceCurrency: "EGP",
                    availability:
                      (product.stock ?? 1) > 0
                        ? "https://schema.org/InStock"
                        : "https://schema.org/OutOfStock",
                  },
                }),
              }}
            />

            {/* 1. HERO TWO-COLUMN PRODUCT SECTION */}
            <section className="ui-card grid gap-8 p-5 sm:p-8 lg:grid-cols-12">
              {/* Visual Gallery (5 cols) */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 space-y-3">
                  <div className="group relative overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#F6F4EE] p-6">
                    <div className="mx-auto flex aspect-[4/4.5] max-h-[420px] items-center justify-center">
                      <img
                        src={activeImage}
                        alt={product.name}
                        onClick={() => setZoomOpen(true)}
                        className="h-full w-full cursor-zoom-in object-contain transition duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      aria-label="تكبير الصورة"
                      className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#181D16] shadow-xs hover:bg-white"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </div>

                  {product.sku && (
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          { id: "front", label: "الوجه الأمامي" },
                          { id: "back", label: "الوجه الخلفي" },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSide(t.id)}
                          className={`flex items-center gap-3 rounded-xl border p-2 text-right transition ${
                            side === t.id
                              ? "border-[#25361B] bg-[#F6F4EE] ring-1 ring-[#25361B]"
                              : "border-[#E5E0D5] bg-white hover:bg-[#F6F4EE]"
                          }`}
                        >
                          <img
                            src={`/packets/${product.sku}-${t.id}.png`}
                            alt={t.label}
                            className="h-12 w-10 rounded-lg bg-white object-contain p-0.5"
                          />
                          <span className="text-xs font-bold text-[#181D16]">
                            {t.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Product Details & Purchase Area (7 cols) */}
              <div className="flex flex-col gap-5 lg:col-span-7">
                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-[#F0ECE2] px-2.5 py-1 text-[#25361B]">
                    {product.category}
                  </span>
                  {product.subcategory && (
                    <span className="rounded-lg bg-[#F6F4EE] px-2.5 py-1 text-[#5B6356]">
                      {product.subcategory}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    متوفر الآن
                  </span>
                  {product.sku && (
                    <span className="mr-auto font-mono text-[11px] text-[#7A8275]">
                      SKU: {product.sku}
                    </span>
                  )}
                </div>

                {/* Title, Headline & Real Rating */}
                <div>
                  <h1 className="text-2xl font-extrabold leading-snug text-[#181D16] sm:text-3xl">
                    {product.name}
                  </h1>
                  {richPage?.headline && (
                    <p className="mt-1.5 text-sm font-extrabold text-[#25361B]">
                      {richPage.headline}
                    </p>
                  )}
                  {richPage?.subtitle && (
                    <p className="mt-1 text-xs font-medium text-[#5B6356]">
                      {richPage.subtitle}
                    </p>
                  )}
                  {avgRating && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#5B6356]">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="text-[#181D16]">{avgRating}</span>
                      <span>({reviews.length} تقييم)</span>
                    </div>
                  )}
                </div>

                {/* Key Selling Points from Product Page */}
                {richPage && richPage.highlights.length > 0 && (
                  <ul className="space-y-1.5 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-3.5 text-xs font-bold text-[#181D16]">
                    {richPage.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#25361B]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Price Block */}
                <div className="flex items-baseline gap-3 border-y border-[#F0ECE2] py-4">
                  <span className="text-3xl font-extrabold text-[#25361B]">
                    {unitPrice} ج.م
                  </span>
                  {discountMultiplier < 1 && (
                    <span className="text-base font-bold text-[#8A9183] line-through">
                      {product.price} ج.م
                    </span>
                  )}
                  <span className="text-xs font-bold text-[#5B6356]">
                    / {product.unit}
                  </span>
                </div>

                {/* Package Selection Cards */}
                <div>
                  <p className="mb-2.5 text-xs font-extrabold text-[#181D16]">
                    اختر الكمية / الباقة:
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { count: 1, title: "قطعة واحدة", sub: "السعر الأساسي", mult: 1 },
                      { count: 3, title: "3 قطع", sub: "وفّر 10%", mult: 0.9 },
                      { count: 10, title: "10 قطع", sub: "وفّر 18%", mult: 0.82 },
                    ].map((tier) => {
                      const selected =
                        (tier.count === 1 && qty < 3) ||
                        (tier.count === 3 && qty >= 3 && qty < 10) ||
                        (tier.count === 10 && qty >= 10);
                      return (
                        <button
                          key={tier.count}
                          type="button"
                          onClick={() => setQty(tier.count)}
                          className={`rounded-xl border p-3 text-right transition ${
                            selected
                              ? "border-[#25361B] bg-[#25361B] text-[#F6F4EE]"
                              : "border-[#E5E0D5] bg-white text-[#181D16] hover:border-[#25361B]"
                          }`}
                        >
                          <p className="text-xs font-extrabold">{tier.title}</p>
                          <p
                            className={`mt-0.5 text-[11px] font-bold ${
                              selected ? "text-[#E29B32]" : "text-[#25361B]"
                            }`}
                          >
                            {tier.sub}
                          </p>
                          <p className="mt-1 text-[11px] opacity-80">
                            {Math.round(product.price * tier.mult)} ج.م / قطعة
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity Stepper + Dominant Buy CTA */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="flex items-center gap-2 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE] px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="rounded-lg p-1.5 hover:bg-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-extrabold">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="rounded-lg p-1.5 hover:bg-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderId(null);
                      setShowOrderModal(true);
                    }}
                    className="ui-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-sm shadow-xs"
                  >
                    <CheckCircle className="h-4 w-4 text-[#E29B32]" />
                    <span>اطلب الآن — {totalPrice} ج.م</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRfqSent(false);
                      setShowRfq(true);
                    }}
                    className="ui-btn-secondary px-4 py-3.5 text-xs"
                  >
                    عرض سعر جملة
                  </button>
                </div>

                {/* Clean 3-Item Trust Bar */}
                <div className="grid gap-3 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/70 p-4 text-xs font-bold text-[#181D16] sm:grid-cols-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#25361B]" />
                    <span>منتج أصلي ومعتمد</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 shrink-0 text-[#25361B]" />
                    <span>توصيل لجميع المحافظات</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 shrink-0 text-[#25361B]" />
                    <span>الدفع عند الاستلام</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. ORGANIZED TABS (Overview / Specs / FAQs / Shipping) */}
            <section className="ui-card overflow-hidden">
              <div className="flex flex-wrap border-b border-[#E5E0D5] bg-[#F6F4EE]/50 px-4">
                {(
                  [
                    { id: "overview", label: "نظرة عامة" },
                    { id: "specs", label: "المواصفات وطريقة الاستخدام" },
                    { id: "faqs", label: "أسئلة بيسألها المشتري" },
                    { id: "shipping", label: "الشحن والتوصيل" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInfoTab(t.id)}
                    className={`border-b-2 px-5 py-3.5 text-xs font-extrabold transition ${
                      infoTab === t.id
                        ? "border-[#25361B] text-[#25361B]"
                        : "border-transparent text-[#5B6356] hover:text-[#181D16]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-6 text-sm leading-relaxed text-[#5B6356]">
                {infoTab === "overview" && (
                  <div className="space-y-4">
                    <p className="leading-8 text-[#181D16]">
                      {richPage?.description || product.description}
                    </p>
                    {richPage?.cta && (
                      <div className="rounded-xl border border-[#E5E0D5] bg-[#F6F4EE] px-4 py-3 text-xs font-bold text-[#25361B]">
                        {richPage.cta}
                      </div>
                    )}
                  </div>
                )}
                {infoTab === "specs" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex justify-between gap-4 rounded-xl bg-[#F6F4EE] px-4 py-3 text-xs">
                      <span className="shrink-0 font-bold">القسم</span>
                      <span className="font-extrabold text-[#181D16]">
                        {product.category}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 rounded-xl bg-[#F6F4EE] px-4 py-3 text-xs">
                      <span className="shrink-0 font-bold">العبوة / وحدة البيع</span>
                      <span className="font-extrabold text-[#181D16]">
                        {product.unit}
                      </span>
                    </div>
                    {product.sku && (
                      <div className="flex justify-between gap-4 rounded-xl bg-[#F6F4EE] px-4 py-3 text-xs">
                        <span className="shrink-0 font-bold">كود المنتج</span>
                        <span className="font-mono font-extrabold text-[#181D16]">
                          {product.sku}
                        </span>
                      </div>
                    )}
                    {richPage?.specs
                      .filter((s) => s.label !== "العبوة")
                      .map((spec, idx) => (
                        <div
                          key={idx}
                          className={`flex justify-between gap-4 rounded-xl bg-[#F6F4EE] px-4 py-3 text-xs ${
                            spec.label === "طريقة الاستخدام" ? "sm:col-span-2" : ""
                          }`}
                        >
                          <span className="shrink-0 font-bold">{spec.label}</span>
                          <span className="text-left font-extrabold text-[#181D16]">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
                {infoTab === "faqs" && (
                  <div className="space-y-3">
                    {richPage && richPage.faqs.length > 0 ? (
                      richPage.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-4"
                        >
                          <h3 className="text-xs font-extrabold text-[#181D16]">
                            {faq.q}
                          </h3>
                          <p className="mt-1.5 text-xs leading-6 text-[#5B6356]">
                            {faq.a}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#7A8275]">
                        لا توجد أسئلة إضافية لهذا المنتج حالياً.
                      </p>
                    )}
                  </div>
                )}
                {infoTab === "shipping" && (
                  <p>
                    يتم تجهيز الطلب وشحنه لجميع محافظات مصر خلال 24 إلى 48 ساعة
                    عمل، مع إمكانية الدفع نقدًا عند الاستلام.
                  </p>
                )}
              </div>
            </section>

            {/* 3. COMPACT CUSTOMER REVIEWS */}
            <section className="ui-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0ECE2] pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#181D16]">
                    تقييمات المشترين ({reviews.length})
                  </h2>
                  {avgRating && (
                    <p className="mt-0.5 text-xs font-bold text-[#5B6356]">
                      متوسط التقييم: {avgRating} من 5
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowReviewForm((v) => !v)}
                  className="ui-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{showReviewForm ? "إغلاق النموذج" : "أضف تقييمك"}</span>
                </button>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-4 space-y-3 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">التقييم:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= revRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={revAuthor}
                      onChange={(e) => setRevAuthor(e.target.value)}
                      placeholder="اسمك"
                      className="ui-input px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="اكتب تجربتك مع المنتج..."
                      className="ui-input px-3.5 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="ui-btn-primary px-5 py-2 text-xs"
                  >
                    نشر التقييم
                  </button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p className="py-8 text-center text-xs font-bold text-[#5B6356]">
                  لا توجد تقييمات بعد — كن أول من يشارك تجربته مع هذا المنتج.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-[#F0ECE2] bg-[#F6F4EE]/40 p-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#181D16]">
                          {rev.author}
                        </span>
                        <span className="font-bold text-amber-600">
                          ★ {rev.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#5B6356]">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. RELATED PRODUCTS */}
            {related.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-extrabold text-[#181D16]">
                  منتجات مشابهة قد تهمك
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((p) => (
                    <Link
                      key={p.id}
                      href={`/store/${p.slug}`}
                      className="ui-card ui-card-hover overflow-hidden p-4"
                    >
                      <div className="aspect-square overflow-hidden rounded-xl bg-[#F6F4EE] p-3">
                        <img
                          src={
                            p.sku
                              ? `/packets/${p.sku}-front.png`
                              : `/images/${p.image_filename}`
                          }
                          alt={p.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <h3 className="mt-3 line-clamp-2 text-xs font-extrabold text-[#181D16]">
                        {p.name}
                      </h3>
                      <p className="mt-1 text-sm font-extrabold text-[#25361B]">
                        {p.price} ج.م
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Instant Order Modal */}
      {showOrderModal && product && (
        <div
          onClick={() => setShowOrderModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0ECE2] pb-3">
              <h2 className="text-base font-extrabold text-[#181D16]">
                إتمام الطلب المباشر
              </h2>
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="rounded-lg p-1 text-[#5B6356] hover:bg-[#F6F4EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orderId ? (
              <div className="py-8 text-center">
                <CheckCircle className="mx-auto h-12 w-12 text-emerald-600" />
                <p className="mt-3 text-base font-extrabold">
                  تم استلام طلبك بنجاح!
                </p>
                <p className="mt-1 text-sm font-bold text-[#25361B]">
                  رقم الطلب: #{orderId}
                </p>
                <Link
                  href="/orders"
                  className="mt-4 inline-block text-xs font-bold text-[#25361B] underline"
                >
                  تتبع حالة الطلب ←
                </Link>
              </div>
            ) : (
              <form onSubmit={handleQuickOrder} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="الاسم بالكامل"
                    className="ui-input px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الموبايل"
                    className="ui-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="ui-input px-3.5 py-2.5 text-sm"
                  >
                    {EGYPT_GOVERNORATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="العنوان بالتفصيل"
                    className="ui-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#F6F4EE] px-4 py-3 text-sm font-extrabold">
                  <span>الإجمالي ({qty} قطعة):</span>
                  <span className="text-[#25361B]">{totalPrice} ج.م</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-btn-primary w-full py-3 text-sm disabled:opacity-50"
                >
                  {submitting ? "جاري التأكيد..." : "تأكيد الطلب (الدفع عند الاستلام)"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* RFQ Modal */}
      {showRfq && product && (
        <div
          onClick={() => setShowRfq(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0ECE2] pb-3">
              <h2 className="text-base font-extrabold">طلب عرض سعر جملة (RFQ)</h2>
              <button
                type="button"
                onClick={() => setShowRfq(false)}
                className="rounded-lg p-1 text-[#5B6356] hover:bg-[#F6F4EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {rfqSent ? (
              <p className="py-6 text-center text-sm font-bold text-emerald-700">
                تم استلام طلب عرض السعر بنجاح! سيتواصل معك فريق المبيعات قريبًا.
              </p>
            ) : (
              <form onSubmit={handleRfqSubmit} className="mt-4 space-y-3">
                <input
                  type="number"
                  min={5}
                  required
                  value={rfqQty}
                  onChange={(e) => setRfqQty(Number(e.target.value))}
                  placeholder="الكمية المطلوبة"
                  className="ui-input w-full px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم / المزرعة"
                  className="ui-input w-full px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="رقم الهاتف"
                  className="ui-input w-full px-3.5 py-2.5 text-sm"
                />
                <button type="submit" className="ui-btn-primary w-full py-3 text-sm">
                  إرسال طلب عرض السعر
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && activeImage && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 left-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={activeImage}
            alt={product?.name || ""}
            className="max-h-[88dvh] max-w-[92vw] rounded-2xl object-contain"
          />
        </div>
      )}

      {/* Sticky Mobile Purchase Bar */}
      {product && !showOrderModal && !showRfq && (
        <div className="fixed right-0 bottom-16 left-0 z-30 flex items-center justify-between gap-3 border-t border-[#E5E0D5] bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md md:hidden">
          <div>
            <p className="text-[10px] font-bold text-[#5B6356]">
              الإجمالي ({qty} {qty === 1 ? "قطعة" : "قطع"})
            </p>
            <p className="text-base font-extrabold text-[#25361B]">
              {totalPrice} ج.م
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderId(null);
              setShowOrderModal(true);
            }}
            className="ui-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs"
          >
            <CheckCircle className="h-4 w-4 text-[#E29B32]" />
            <span>اطلب الآن — الدفع عند الاستلام</span>
          </button>
        </div>
      )}
    </div>
  );
}
