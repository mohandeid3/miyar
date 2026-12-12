"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const QUICK_TAGS = ["طماطم", "قمح", "سماد NPK", "مبيد فطري", "أنظمة ري"];

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submitSearch(term: string) {
    const q = term.trim();
    if (!q) {
      router.push("/store");
    } else {
      router.push(`/store?q=${encodeURIComponent(q)}`);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(query);
        }}
        className="flex items-center overflow-hidden rounded-xl border border-[#D8D1C2] bg-white p-1.5 shadow-lg"
      >
        <Search className="mr-3 h-5 w-5 shrink-0 text-[#5C6454]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن بذور، أسمدة، مبيدات، أو كود المنتج..."
          className="flex-1 bg-transparent px-3 py-3 text-sm text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none sm:text-base"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#2E3D21] px-6 py-3 text-sm font-extrabold text-[#F4F0E8] transition hover:bg-[#243019]"
        >
          بحث
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-[#5C6454]">الأكثر بحثاً:</span>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => submitSearch(tag)}
            className="rounded-md border border-[#D8D1C2] bg-white px-3 py-1 font-semibold text-[#1D221A] transition hover:border-[#2E3D21] hover:bg-[#EFEAE0]"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
