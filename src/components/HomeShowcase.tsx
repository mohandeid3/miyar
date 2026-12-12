"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/db";

const TABS = [
  { id: "all", label: "الأكثر طلباً" },
  { id: "بذور خضروات", label: "بذور خضروات" },
  { id: "أسمدة ومغذيات", label: "أسمدة ومغذيات" },
  { id: "مبيدات ومكافحة آفات", label: "مبيدات ومكافحة آفات" },
  { id: "أنظمة ري", label: "أنظمة ري" },
  { id: "مستلزمات زراعة منزلية", label: "زراعة منزلية" },
];

export function HomeShowcase({ products }: { products: Product[] }) {
  const [activeTab, setActiveTab] = useState("all");

  const filtered =
    activeTab === "all"
      ? products.slice(0, 8)
      : products.filter((p) => p.category === activeTab).slice(0, 8);

  const spotlight = filtered[0];
  const rest = filtered.slice(1, 7);

  return (
    <section className="mx-auto max-w-[1600px] px-6 py-20 sm:px-10 lg:px-14">
      {/* Header + Interactive Category Tabs */}
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#DDD6C7] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#3B4D2B]">
            مختارات متجر معيار
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#1D221A] sm:text-4xl">
            عبوات معيار الرسمية — جاهزة لموسمك
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === tab.id
                  ? "bg-[#243019] text-[#F4F0E8]"
                  : "border border-[#D8D1C2] bg-white text-[#1D221A] hover:border-[#243019]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Lookbook Grid: 1 Large Spotlight + 6 Hover-Flip Cards */}
      {spotlight && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Spotlight Card (4 cols) */}
          <Link
            href={`/store/${spotlight.slug}`}
            className="group relative flex flex-col justify-between overflow-hidden border border-[#DDD6C7] bg-[#243019] p-6 text-[#F4F0E8] lg:col-span-4"
          >
            <div>
              <span className="inline-block bg-[#E69D36] px-3 py-1 text-[11px] font-extrabold text-[#1D221A]">
                الأكثر طلباً في {spotlight.category}
              </span>
              <h3 className="mt-4 text-2xl font-bold leading-snug">
                {spotlight.name}
              </h3>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#D8D1C2]">
                {spotlight.description}
              </p>
            </div>

            <div className="relative my-6 aspect-[3/4] w-full overflow-hidden bg-[#F2EEE5] p-4">
              <img
                src={
                  spotlight.sku
                    ? `/packets/${spotlight.sku}-front.png`
                    : `/images/${spotlight.image_filename}`
                }
                alt={spotlight.name}
                className="h-full w-full object-contain transition duration-500 group-hover:opacity-0"
              />
              {spotlight.sku && (
                <img
                  src={`/packets/${spotlight.sku}-back.png`}
                  alt={`${spotlight.name} - الخلفية`}
                  className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition duration-500 group-hover:opacity-100"
                />
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4">
              <div>
                <span className="block text-[11px] text-[#C9C2B2]">
                  {spotlight.unit}
                </span>
                <span className="text-2xl font-extrabold text-[#E69D36]">
                  {spotlight.price} ج.م
                </span>
              </div>
              <span className="bg-[#F4F0E8] px-4 py-2 text-xs font-extrabold text-[#1D221A] transition group-hover:bg-[#E69D36]">
                اطلب الآن ←
              </span>
            </div>
          </Link>

          {/* 6 Product Cards (8 cols) */}
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:col-span-8">
            {rest.map((product) => (
              <Link
                key={product.id}
                href={`/store/${product.slug}`}
                className="group flex flex-col justify-between border border-[#E2DDD2] bg-white p-4 transition hover:border-[#3B4D2B]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EEE5] p-3">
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
                      className="absolute inset-0 h-full w-full object-contain p-3 opacity-0 transition duration-300 group-hover:opacity-100"
                    />
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold text-[#6B7062]">
                    {product.category}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-sm font-bold text-[#1D221A] group-hover:text-[#3B4D2B]">
                    {product.name}
                  </h3>
                  <div className="mt-2 flex items-center justify-between border-t border-[#EFEAE0] pt-2.5">
                    <span className="text-base font-extrabold text-[#3B4D2B]">
                      {product.price} ج.م
                    </span>
                    <span className="text-[11px] text-[#6B7062]">
                      {product.unit}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          href="/store"
          className="inline-block border-2 border-[#243019] px-10 py-3.5 text-sm font-extrabold text-[#243019] transition hover:bg-[#243019] hover:text-[#F4F0E8]"
        >
          استكشف كل الـ 400 منتج في المتجر ←
        </Link>
      </div>
    </section>
  );
}
