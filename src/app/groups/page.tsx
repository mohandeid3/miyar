"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Users, Check, Plus, ArrowLeft } from "lucide-react";

interface AgriGroup {
  id: string;
  name: string;
  topic: string;
  members: string;
  description: string;
  cover: string;
}

const GROUPS: AgriGroup[] = [
  {
    id: "wheat",
    name: "مزارعو القمح والمحاصيل الحقلية",
    topic: "القمح",
    members: "4.8 ألف عضو",
    description:
      "برامج التسميد، رية المحاياة، مقاومة الصدأ الأصفر، وأفضل أصناف التقاوي المعتمدة.",
    cover: "/articles/vegetable-planting-calendar-egypt.jpg",
  },
  {
    id: "tomato",
    name: "الصوب الزراعية والطماطم",
    topic: "الطماطم",
    members: "6.2 ألف عضو",
    description:
      "إدارة الصوب، مكافحة الذبابة البيضاء والندوة المتأخرة، وزيادة العقد والإنتاجية.",
    cover: "/articles/growing-tomatoes-from-seed.jpg",
  },
  {
    id: "potato",
    name: "مزارعو البطاطس في مصر",
    topic: "البطاطس",
    members: "3.1 ألف عضو",
    description:
      "مواعيد العروات، تقاوي البطاطس، التسميد البوتاسي، والوقاية من الندوات.",
    cover: "/articles/understanding-npk-ratios.jpg",
  },
  {
    id: "citrus",
    name: "بساتين الموالح والفاكهة",
    topic: "الموالح",
    members: "2.7 ألف عضو",
    description:
      "التقليم، تنظيم الري وقت التزهير، وبرامج العناصر الصغرى لرفع جودة الثمار.",
    cover: "/articles/aphids-whitefly-integrated-control.jpg",
  },
  {
    id: "home",
    name: "الزراعة المنزلية والأسطح",
    topic: "عام",
    members: "5.4 ألف عضو",
    description:
      "زراعة الخضروات والأعشاب على البلكونة والسطح، خلطات التربة، وأنظمة الري بالتنقيط.",
    cover: "/articles/rooftop-gardening-egypt.jpg",
  },
];

export default function GroupsPage() {
  const [joined, setJoined] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maasara_joined_groups");
      if (saved) setJoined(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  function toggleJoin(id: string) {
    setJoined((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem("maasara_joined_groups", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F0F2F5]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2E3D21] text-[#F4F0E8]">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#1D221A] sm:text-3xl">
                المجموعات الزراعية المتخصصة
              </h1>
              <p className="text-sm text-[#5C6454]">
                انضم لمجموعات محصولك وتبادل الخبرات اليومية مع المزارعين
                والمهندسين
              </p>
            </div>
          </div>

          <Link
            href="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E3D21] px-5 py-2.5 text-xs font-bold text-[#F4F0E8] hover:bg-[#243019]"
          >
            <span>العودة للتايم لاين العام</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GROUPS.map((g) => {
            const isJoined = joined.includes(g.id);
            return (
              <div
                key={g.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white shadow-xs transition hover:shadow-md"
              >
                <div>
                  <div className="h-40 w-full overflow-hidden bg-[#EAE5DA]">
                    <img
                      src={g.cover}
                      alt={g.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-bold text-[#2E3D21]">
                      {g.members}
                    </span>
                    <h2 className="mt-1 text-lg font-extrabold text-[#050505]">
                      {g.name}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#65676B]">
                      {g.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-gray-100 p-4">
                  <button
                    onClick={() => toggleJoin(g.id)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      isJoined
                        ? "bg-[#EAE5DA] text-[#2E3D21]"
                        : "bg-[#1877F2] text-white hover:bg-[#166FE5]"
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>منضم ✓</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>انضمام للمجموعة</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/community?topic=${encodeURIComponent(g.topic)}`}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-[#050505] hover:bg-[#F0F2F5]"
                  >
                    دخول
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
