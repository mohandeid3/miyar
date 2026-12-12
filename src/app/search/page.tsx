"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Search, ShoppingBag, Users, MessageSquare, Film } from "lucide-react";
import type { Product, CommunityPost, Reel } from "@/lib/db";

interface SafeUser {
  id: number;
  name: string;
  role: string;
  governorate?: string;
  avatar?: string;
  verified?: boolean;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [tab, setTab] = useState<"all" | "products" | "posts" | "users" | "reels">("all");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    products: Product[];
    posts: CommunityPost[];
    users: SafeUser[];
    reels: Reel[];
  }>({ products: [], posts: [], users: [], reels: [] });

  async function runSearch(q: string, t: string) {
    if (!q.trim()) {
      setResults({ products: [], posts: [], users: [], reels: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(q.trim())}&type=${t}`
      );
      if (res.ok) {
        setResults(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSearch(query, tab);
  }, [tab]);

  const totalCount =
    results.products.length +
    results.posts.length +
    results.users.length +
    results.reels.length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F0E8] text-[#1D221A]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query, tab);
          }}
          className="flex gap-2 rounded-2xl border border-[#E2DDD2] bg-white p-2 shadow-xs"
        >
          <div className="flex flex-1 items-center gap-2 px-3">
            <Search className="h-5 w-5 text-[#5C6454]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن منتج، محصول، مهندس، مزارع، أو منشور..."
              className="w-full py-2 text-sm text-[#1D221A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#2E3D21] px-6 py-2.5 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019]"
          >
            بحث
          </button>
        </form>

        {/* Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "الكل" },
              { id: "products", label: "المنتجات" },
              { id: "posts", label: "المنشورات" },
              { id: "users", label: "الأشخاص والمهندسون" },
              { id: "reels", label: "الريلز" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-[#2E3D21] text-[#F4F0E8]"
                  : "border border-[#E2DDD2] bg-white text-[#5C6454] hover:bg-[#EAE5DA]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && (
          <p className="mt-8 text-center text-sm font-bold text-[#5C6454]">
            جاري البحث...
          </p>
        )}

        {!loading && query.trim() && totalCount === 0 && (
          <div className="mt-8 rounded-2xl border border-[#E2DDD2] bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#5C6454]">
              لا توجد نتائج مطابقة لـ «{query}»
            </p>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Users */}
          {results.users.length > 0 && (
            <section className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <Users className="h-5 w-5 text-[#2E3D21]" />
                <span>الأشخاص والمهندسون ({results.users.length})</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {results.users.map((u) => (
                  <Link
                    key={u.id}
                    href={`/profile/${encodeURIComponent(u.name)}`}
                    className="flex items-center gap-3 rounded-xl border border-[#EFEAE0] p-3 hover:bg-[#F4F0E8]"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2E3D21] font-bold text-[#F4F0E8]">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="h-full w-full object-cover" />
                      ) : (
                        u.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold">{u.name}</p>
                      <p className="text-xs text-[#5C6454]">
                        {u.role} {u.governorate ? `• ${u.governorate}` : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Products */}
          {results.products.length > 0 && (
            <section className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <ShoppingBag className="h-5 w-5 text-[#2E3D21]" />
                <span>المنتجات ({results.products.length})</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {results.products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/store/${p.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[#EFEAE0] p-3 hover:bg-[#F4F0E8]"
                  >
                    <img
                      src={
                        p.sku
                          ? `/packets/${p.sku}-front.png`
                          : `/images/${p.image_filename}`
                      }
                      alt={p.name}
                      className="h-14 w-14 rounded-lg bg-[#F4F0E8] object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{p.name}</p>
                      <p className="text-xs font-bold text-[#2E3D21]">
                        {p.price} ج.م • {p.category}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Posts */}
          {results.posts.length > 0 && (
            <section className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <MessageSquare className="h-5 w-5 text-[#2E3D21]" />
                <span>المنشورات ({results.posts.length})</span>
              </h2>
              <div className="space-y-3">
                {results.posts.map((post) => (
                  <Link
                    key={post.id}
                    href="/community"
                    className="block rounded-xl border border-[#EFEAE0] p-3.5 hover:bg-[#F4F0E8]"
                  >
                    <div className="flex items-center justify-between text-xs text-[#5C6454]">
                      <span className="font-bold text-[#1D221A]">{post.author}</span>
                      <span className="rounded-full bg-[#EAE5DA] px-2 py-0.5 font-bold">
                        {post.crop}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#1D221A]">
                      {post.content}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Reels */}
          {results.reels.length > 0 && (
            <section className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
                <Film className="h-5 w-5 text-[#2E3D21]" />
                <span>الريلز ({results.reels.length})</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {results.reels.map((r) => (
                  <Link
                    key={r.id}
                    href="/reels"
                    className="rounded-xl border border-[#EFEAE0] p-3 hover:bg-[#F4F0E8]"
                  >
                    <p className="text-xs font-bold text-[#5C6454]">
                      {r.author} • {r.crop}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm font-bold text-[#1D221A]">
                      {r.caption}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F0E8]" />}>
      <SearchContent />
    </Suspense>
  );
}
