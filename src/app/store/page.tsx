"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Search,
  CheckCircle,
  X,
  Heart,
  ArrowUpDown,
  Truck,
  Sparkles,
  Package,
  ShieldCheck,
  Banknote,
} from "lucide-react";
import type { Product } from "@/lib/db";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";
import { trackInterest, getTopInterests } from "@/lib/personalization";

const PAGE_SIZE = 24;
const FREE_SHIPPING_THRESHOLD = 500;

export default function StorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4EE]" />}>
      <StoreContent />
    </Suspense>
  );
}

function StoreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "الكل";
  const initialQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [priceRange, setPriceRange] = useState<"all" | "under100" | "100to300" | "over300">("all");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );
  const [search, setSearch] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [topInterests, setTopInterests] = useState<string[]>([]);

  // Cart & Checkout
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [address, setAddress] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get("q") || "");
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .finally(() => setLoading(false));

    try {
      const savedCart = localStorage.getItem("maasara_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("maasara_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
      setTopInterests(getTopInterests(3));

      // Auto-fill checkout fields from logged-in user account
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
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("maasara_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("maasara_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { الكل: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const categories = useMemo(() => Object.keys(categoryCounts), [categoryCounts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (onlyWishlist && !wishlist.includes(p.id)) return false;
      const matchCat =
        selectedCategory === "الكل" || p.category === selectedCategory;
      const matchPrice =
        priceRange === "all" ||
        (priceRange === "under100" && p.price < 100) ||
        (priceRange === "100to300" && p.price >= 100 && p.price <= 300) ||
        (priceRange === "over300" && p.price > 300);
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q));
      return matchCat && matchPrice && matchSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, priceRange, search, sortBy, onlyWishlist, wishlist]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  function toggleWishlist(id: number) {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function addToCart(product: Product) {
    setOrderId(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setToastMsg(`تمت إضافة "${product.name}" إلى السلة`);
    setTimeout(() => {
      setToastMsg((curr) =>
        curr === `تمت إضافة "${product.name}" إلى السلة` ? null : curr
      );
    }, 2200);
  }

  function updateQty(id: number, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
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
    } finally {
      setSubmitting(false);
    }
  }

  function resetFilters() {
    setSelectedCategory("الكل");
    setPriceRange("all");
    setSearch("");
    setOnlyWishlist(false);
    setSortBy("default");
    setPage(1);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Store Header Banner */}
        <section className="ui-card mb-6 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#25361B]">
                <Package className="h-4 w-4 text-[#E29B32]" />
                <span>المتجر الزراعي الرسمي</span>
              </div>
              <h1 className="mt-1 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                متجر معيار الزراعي
              </h1>
              <p className="mt-1 text-xs font-medium text-[#5B6356] sm:text-sm">
                عرض {filteredProducts.length} منتج معتمد — اضغط على أي منتج
                لمشاهدة طريقة الاستخدام والمواصفات الكاملة
              </p>
            </div>

            {/* Search, Sort, Wishlist, Cart */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8275]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="ابحث بالاسم أو الكود (AG-0001)..."
                  className="ui-input pr-10 pl-8 py-2.5 text-xs sm:text-sm"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                    title="مسح البحث"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#7A8275] hover:bg-[#F0ECE2] hover:text-[#181D16]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5">
                <ArrowUpDown className="h-4 w-4 text-[#5B6356]" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "default" | "price-asc" | "price-desc"
                    )
                  }
                  className="bg-transparent text-xs font-bold text-[#181D16] focus:outline-none"
                >
                  <option value="default">الترتيب الافتراضي</option>
                  <option value="price-asc">السعر: الأقل للأعلى</option>
                  <option value="price-desc">السعر: الأعلى للأقل</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOnlyWishlist((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  onlyWishlist
                    ? "border-red-500 bg-red-50 text-red-600"
                    : "border-[#E5E0D5] bg-white text-[#181D16] hover:bg-[#F6F4EE]"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${onlyWishlist ? "fill-red-500" : ""}`}
                />
                <span>المفضلة ({wishlist.length})</span>
              </button>

              <Link
                href="/cart"
                className="ui-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm"
              >
                <ShoppingCart className="h-4 w-4 text-[#E29B32]" />
                <span>السلة</span>
                {totalItems > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E29B32] px-1 text-[11px] font-extrabold text-[#181D16]">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Trust Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F0ECE2] pt-3.5 text-[11px] font-bold text-[#5B6356]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#25361B]" />
              منتجات زراعية أصلية ومعتمدة
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#25361B]" />
              توصيل لجميع محافظات مصر (24–48 ساعة)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5 text-[#25361B]" />
              الدفع عند الاستلام
            </span>
          </div>
        </section>

        {/* Categories Bar */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {categories.map((cat) => {
            const active = selectedCategory === cat && !onlyWishlist;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setOnlyWishlist(false);
                  setPage(1);
                  trackInterest(cat, 2);
                  setTopInterests(getTopInterests(3));
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#25361B] text-[#F6F4EE] shadow-xs"
                    : "border border-[#E5E0D5] bg-white text-[#181D16] hover:border-[#25361B]"
                }`}
              >
                {cat}{" "}
                <span className={active ? "text-[#E29B32]" : "text-[#7A8275]"}>
                  ({categoryCounts[cat] || 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Price Range Quick Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-extrabold text-[#5B6356]">نطاق السعر:</span>
          {[
            { id: "all", label: "كل الأسعار" },
            { id: "under100", label: "أقل من 100 ج.م" },
            { id: "100to300", label: "100 – 300 ج.م" },
            { id: "over300", label: "أكثر من 300 ج.م" },
          ].map((pr) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => {
                setPriceRange(pr.id as typeof priceRange);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                priceRange === pr.id
                  ? "bg-[#E29B32] text-[#181D16]"
                  : "border border-[#E5E0D5] bg-white text-[#5B6356] hover:border-[#25361B]"
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>

        {/* Personalized Recommendations Strip */}
        {topInterests.length > 0 &&
          products.length > 0 &&
          !search.trim() &&
          selectedCategory === "الكل" &&
          !onlyWishlist && (
            <section className="ui-card mb-6 p-5">
              <div className="mb-3.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E29B32]" />
                <h2 className="text-sm font-extrabold text-[#181D16]">
                  مقترح لك حسب اهتماماتك ({topInterests.join(" • ")})
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {products
                  .filter((p) =>
                    topInterests.some(
                      (t) =>
                        p.category.includes(t) ||
                        p.name.includes(t) ||
                        p.description.includes(t)
                    )
                  )
                  .slice(0, 4)
                  .map((p) => (
                    <Link
                      key={p.id}
                      href={`/store/${p.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-3 transition hover:border-[#25361B] hover:bg-white"
                    >
                      <img
                        src={
                          p.sku
                            ? `/packets/${p.sku}-front.png`
                            : `/images/${p.image_filename}`
                        }
                        alt={p.name}
                        className="h-14 w-12 shrink-0 rounded-lg bg-white object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold text-[#181D16]">
                          {p.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5B6356]">
                          {p.unit}
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-[#25361B]">
                          {p.price} ج.م
                        </p>
                      </div>
                    </Link>
                  ))}
              </div>
            </section>
          )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="ui-card animate-pulse overflow-hidden p-4"
              >
                <div className="aspect-[4/4] w-full rounded-xl bg-[#EAE5DA]" />
                <div className="mt-4 h-3 w-1/3 rounded bg-[#EAE5DA]" />
                <div className="mt-2 h-4 w-4/5 rounded bg-[#EAE5DA]" />
                <div className="mt-4 flex justify-between">
                  <div className="h-5 w-16 rounded bg-[#EAE5DA]" />
                  <div className="h-8 w-24 rounded-lg bg-[#EAE5DA]" />
                </div>
              </div>
            ))}
          </div>
        ) : paginatedProducts.length === 0 ? (
          /* Empty State */
          <div className="ui-card flex flex-col items-center justify-center py-16 text-center">
            <Package className="h-10 w-10 text-[#8A9183]" />
            <h2 className="mt-3 text-lg font-extrabold text-[#181D16]">
              لا توجد منتجات مطابقة لبحثك
            </h2>
            <p className="mt-1 text-xs text-[#5B6356]">
              جرّب تغيير كلمة البحث أو اختيار قسم آخر من الأقسام المتاحة.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="ui-btn-primary mt-5 px-5 py-2.5 text-xs"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {paginatedProducts.map((product) => {
              const isWished = wishlist.includes(product.id);
              const inCartItem = cart.find((c) => c.product.id === product.id);
              return (
                <article
                  key={product.id}
                  className="ui-card group relative flex flex-col justify-between overflow-hidden transition hover:-translate-y-0.5 hover:border-[#25361B]/40 hover:shadow-md"
                >
                  {/* Top Badges */}
                  {product.sku && (
                    <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-lg bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#5B6356] backdrop-blur-xs">
                      {product.sku}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    title="حفظ في المفضلة"
                    className="absolute left-3 top-3 z-10 rounded-full bg-white/95 p-2 shadow-xs transition hover:scale-105"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWished
                          ? "fill-red-500 text-red-500"
                          : "text-[#5B6356]"
                      }`}
                    />
                  </button>

                  {/* Product Visual + Info Link */}
                  <Link href={`/store/${product.slug}`} className="block flex-1">
                    {(product.sku || product.image_filename) && (
                      <div className="relative aspect-square w-full overflow-hidden bg-[#F6F4EE] p-4">
                        <img
                          src={
                            product.sku
                              ? `/packets/${product.sku}-front.png`
                              : `/images/${product.image_filename}`
                          }
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition duration-300 group-hover:opacity-0"
                        />
                        {product.sku && (
                          <img
                            src={`/packets/${product.sku}-back.png`}
                            alt={`${product.name} - الخلفية`}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition duration-300 group-hover:opacity-100"
                          />
                        )}
                      </div>
                    )}

                    <div className="p-4 pb-2">
                      <span className="inline-block rounded-md bg-[#F0ECE2] px-2 py-0.5 text-[11px] font-bold text-[#25361B]">
                        {product.category}
                      </span>
                      <h2 className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug text-[#181D16] group-hover:text-[#25361B]">
                        {product.name}
                      </h2>
                      <p className="mt-1 text-[11px] font-bold text-[#7A8275]">
                        {product.unit}
                      </p>
                    </div>
                  </Link>

                  {/* Price & Actions (Add to Cart + Buy Now) */}
                  <div className="mt-2 border-t border-[#F0ECE2] px-4 py-3">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-base font-extrabold text-[#25361B]">
                        {product.price} ج.م
                      </span>
                      {inCartItem && (
                        <span className="text-[11px] font-bold text-[#5B6356]">
                          في السلة: {inCartItem.qty}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="ui-btn-secondary inline-flex items-center justify-center gap-1 py-2 text-[11px]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#25361B]" />
                        <span>أضف للسلة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product);
                          router.push("/cart");
                        }}
                        className="ui-btn-primary inline-flex items-center justify-center gap-1 py-2 text-[11px]"
                      >
                        <CheckCircle className="h-3.5 w-3.5 text-[#E29B32]" />
                        <span>اشترِ الآن</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="ui-btn-secondary px-4 py-2 text-xs disabled:opacity-40"
            >
              السابق
            </button>

            <span className="rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-extrabold text-[#181D16]">
              صفحة {page} من {totalPages}
            </span>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="ui-btn-secondary px-4 py-2 text-xs disabled:opacity-40"
            >
              التالي
            </button>
          </div>
        )}
      </main>

      {/* Non-intrusive Add-to-Cart Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-[#181D16] px-4 py-3 text-xs font-bold text-[#F6F4EE] shadow-xl sm:bottom-6">
          <CheckCircle className="h-4 w-4 text-[#E29B32]" />
          <span>{toastMsg}</span>
          <Link
            href="/cart"
            onClick={() => setToastMsg(null)}
            className="rounded-lg bg-[#E29B32] px-2.5 py-1 text-[11px] font-extrabold text-[#181D16]"
          >
            عرض السلة
          </Link>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E0D5] px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-[#25361B]" />
                <h2 className="text-base font-extrabold text-[#181D16]">
                  سلة التسوق ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-[#5B6356] hover:bg-[#F6F4EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {orderId ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle className="mx-auto h-12 w-12 text-emerald-600" />
                  <h3 className="mt-3 text-lg font-extrabold text-[#181D16]">
                    تم تسجيل طلبك بنجاح!
                  </h3>
                  <p className="mt-1 text-xs font-bold text-[#5B6356]">
                    رقم الطلب: #{orderId} — سيتواصل معك فريق معيار لتأكيد الشحن.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderId(null);
                      setCartOpen(false);
                    }}
                    className="ui-btn-primary mt-5 px-5 py-2.5 text-xs"
                  >
                    متابعة التسوق
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingCart className="h-10 w-10 text-[#C9C2B2]" />
                  <p className="mt-3 text-sm font-bold text-[#5B6356]">
                    سلة التسوق فارغة حالياً
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free Shipping Progress */}
                  <div className="rounded-xl border border-[#E5E0D5] bg-[#F6F4EE] p-3.5">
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
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D5]">
                      <div
                        className="h-full rounded-full bg-[#25361B] transition-all"
                        style={{ width: `${freeShippingPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-2.5">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-extrabold text-[#181D16]">
                            {item.product.name}
                          </p>
                          <p className="mt-0.5 text-[11px] font-bold text-[#5B6356]">
                            {item.product.price} ج.م × {item.qty}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item.product.id, -1)}
                            className="rounded-lg border border-[#E5E0D5] p-1 hover:bg-[#F6F4EE]"
                          >
                            {item.qty === 1 ? (
                              <Trash2 className="h-3.5 w-3.5 text-red-500" />
                            ) : (
                              <Minus className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <span className="w-6 text-center text-xs font-extrabold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.product.id, 1)}
                            className="rounded-lg border border-[#E5E0D5] p-1 hover:bg-[#F6F4EE]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Direct Checkout Form */}
                  <form
                    id="store-checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3 border-t border-[#E5E0D5] pt-4"
                  >
                    <p className="text-xs font-extrabold text-[#181D16]">
                      بيانات التوصيل (الدفع عند الاستلام)
                    </p>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="الاسم بالكامل"
                      className="ui-input text-xs"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="رقم الموبايل"
                      className="ui-input text-xs"
                    />
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="ui-input text-xs"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="العنوان بالتفصيل (القرية / المركز)"
                      className="ui-input text-xs"
                    />
                  </form>
                </div>
              )}
            </div>

            {cart.length > 0 && !orderId && (
              <div className="border-t border-[#E5E0D5] bg-[#F6F4EE]/60 p-5">
                <div className="mb-3 flex items-center justify-between text-sm font-extrabold text-[#181D16]">
                  <span>الإجمالي</span>
                  <span className="text-lg text-[#25361B]">{total} ج.م</span>
                </div>
                <button
                  type="submit"
                  form="store-checkout-form"
                  disabled={submitting}
                  className="ui-btn-primary w-full py-3.5 text-sm disabled:opacity-50"
                >
                  {submitting
                    ? "جاري تأكيد الطلب..."
                    : "تأكيد الطلب (الدفع عند الاستلام)"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
