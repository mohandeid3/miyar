"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { BookOpen, Clock, Search } from "lucide-react";

interface ArticleSummary {
  slug: string;
  title: string;
  meta_description: string;
  topic_group_ar: string;
  catalog_category: string;
  reading_time_min: number;
  image_filename: string;
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [topic, setTopic] = useState("الكل");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/articles")
      .then((res) => res.json())
      .then((data) => setArticles(data));
  }, []);

  const topics = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.topic_group_ar)));
    return ["الكل", ...unique];
  }, [articles]);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const matchTopic = topic === "الكل" || a.topic_group_ar === topic;
      const matchSearch =
        !search.trim() ||
        a.title.includes(search) ||
        a.meta_description.includes(search);
      return matchTopic && matchSearch;
    });
  }, [articles, topic, search]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B4D2B] text-[#F5F2EB]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#1F241D] sm:text-3xl">
                مكتبة مقالات معيار ({filtered.length} مقال)
              </h1>
              <p className="text-sm text-[#5C6454]">
                أدلة زراعية عملية في التسميد، الري، المكافحة، والزراعة المنزلية
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-3 h-4 w-4 text-[#8A9183]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في المقالات..."
              className="w-full rounded-xl border border-[#C9C2B2] bg-white py-2.5 pr-10 pl-4 text-sm focus:border-[#3B4D2B] focus:outline-none"
            />
          </div>
        </div>

        {/* Topic Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setTopic(t)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                topic === t
                  ? "bg-[#3B4D2B] text-[#F5F2EB]"
                  : "border border-[#E2DDD2] bg-white text-[#1F241D] hover:bg-[#EAE5DA]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((article) => (
            <Link
              key={article.slug}
              href={`/articles/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E2DDD2] bg-white transition hover:shadow-md"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE5DA]">
                <img
                  src={`/articles/${article.image_filename}`}
                  alt={article.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#3B4D2B]">
                    <span className="rounded bg-[#EAE5DA] px-2 py-0.5">
                      {article.topic_group_ar}
                    </span>
                    <span className="flex items-center gap-1 text-[#5C6454]">
                      <Clock className="h-3 w-3" />
                      {article.reading_time_min} دقائق
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-[#1F241D] group-hover:text-[#3B4D2B]">
                    {article.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5C6454]">
                    {article.meta_description}
                  </p>
                </div>
                <span className="mt-4 inline-block text-xs font-bold text-[#3B4D2B]">
                  اقرأ المقال كاملاً ←
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
