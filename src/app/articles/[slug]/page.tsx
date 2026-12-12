"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { ArrowRight, Clock, ShoppingBag } from "lucide-react";
import type { Article } from "@/lib/articles";
import type { Product } from "@/lib/db";

export default function ArticleDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F2EB]" />}>
      <ArticleDetailContent />
    </Suspense>
  );
}

function ArticleDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [article, setArticle] = useState<Article | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/articles?slug=${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setArticle(data.article);
          setRelatedProducts(data.relatedProducts || []);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <Link
          href="/articles"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#3B4D2B] hover:underline"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لمكتبة المقالات</span>
        </Link>

        {loading ? (
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-12 text-center text-sm text-[#5C6454]">
            جاري تحميل المقال...
          </div>
        ) : !article ? (
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-12 text-center text-sm text-[#5C6454]">
            المقال غير موجود.
          </div>
        ) : (
          <article className="overflow-hidden rounded-2xl border border-[#E2DDD2] bg-white">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EAE5DA]">
              <img
                src={`/articles/${article.image_filename}`}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#3B4D2B]">
                <span className="rounded bg-[#EAE5DA] px-2.5 py-1">
                  {article.topic_group_ar}
                </span>
                <span className="flex items-center gap-1 text-[#5C6454]">
                  <Clock className="h-3.5 w-3.5" />
                  وقت القراءة: {article.reading_time_min} دقائق
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold leading-snug text-[#1F241D] sm:text-4xl">
                {article.title}
              </h1>
              <p className="mt-3 text-base text-[#5C6454]">
                {article.meta_description}
              </p>

              <div
                className="mt-8 space-y-4 text-base leading-8 text-[#1F241D] [&_a]:font-bold [&_a]:text-[#3B4D2B] [&_a]:underline [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#1F241D] [&_ul]:list-disc [&_ul]:pr-6 [&_ul]:space-y-1.5 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-[#E2DDD2] [&_th]:bg-[#F5F2EB] [&_th]:p-2.5 [&_th]:text-right [&_td]:border [&_td]:border-[#E2DDD2] [&_td]:p-2.5"
                dangerouslySetInnerHTML={{ __html: article.body_html }}
              />
            </div>

            {/* Related Products from Store */}
            {relatedProducts.length > 0 && (
              <div className="border-t border-[#E2DDD2] bg-[#F5F2EB] p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#1F241D]">
                  <ShoppingBag className="h-5 w-5 text-[#3B4D2B]" />
                  <h2>منتجات مذكورة في هذا المقال</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {relatedProducts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/store/${p.slug}`}
                      className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2DDD2] bg-white transition hover:border-[#3B4D2B]"
                    >
                      {p.image_filename && (
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE5DA]">
                          <img
                            src={`/images/${p.image_filename}`}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-3">
                        <p className="line-clamp-1 text-xs font-bold text-[#1F241D]">
                          {p.name}
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-[#3B4D2B]">
                          {p.price} ج.م
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
