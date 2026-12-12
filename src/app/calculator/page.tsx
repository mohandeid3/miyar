"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Calculator, Sprout, Droplets, ShoppingBag } from "lucide-react";

interface CropPlan {
  name: string;
  seedsPerFeddan: string;
  npkKgPerFeddan: number;
  ureaKgPerFeddan: number;
  superPhosphateKgPerFeddan: number;
  potassiumKgPerFeddan: number;
  irrigationNote: string;
  storeQuery: string;
}

const CROP_PLANS: Record<string, CropPlan> = {
  القمح: {
    name: "القمح",
    seedsPerFeddan: "60 كجم تقاوي معتمدة",
    npkKgPerFeddan: 25,
    ureaKgPerFeddan: 150,
    superPhosphateKgPerFeddan: 100,
    potassiumKgPerFeddan: 50,
    irrigationNote: "رية المحاياة بعد 21 يوماً ثم كل 15–20 يوماً حسب الجو.",
    storeQuery: "قمح",
  },
  الطماطم: {
    name: "الطماطم",
    seedsPerFeddan: "6,000 – 7,000 شتلة",
    npkKgPerFeddan: 50,
    ureaKgPerFeddan: 120,
    superPhosphateKgPerFeddan: 200,
    potassiumKgPerFeddan: 100,
    irrigationNote: "ري منتظم بالتنقيط يومياً أو كل يومين حسب الحرارة.",
    storeQuery: "طماطم",
  },
  البطاطس: {
    name: "البطاطس",
    seedsPerFeddan: "1.25 – 1.5 طن تقاوي",
    npkKgPerFeddan: 40,
    ureaKgPerFeddan: 150,
    superPhosphateKgPerFeddan: 250,
    potassiumKgPerFeddan: 100,
    irrigationNote: "ري منتظم وتجنب العطش أو التغريق لمنع تشقق الدرنات.",
    storeQuery: "بطاطس",
  },
  الخيار: {
    name: "الخيار",
    seedsPerFeddan: "1.5 كجم بذور (أو 4,000 شتلة)",
    npkKgPerFeddan: 45,
    ureaKgPerFeddan: 100,
    superPhosphateKgPerFeddan: 150,
    potassiumKgPerFeddan: 75,
    irrigationNote: "ري خفيف متقارب كل 2–3 أيام مع تسميد أسبوعي متوازن.",
    storeQuery: "خيار",
  },
  الموالح: {
    name: "الموالح",
    seedsPerFeddan: "150 – 200 شتلة",
    npkKgPerFeddan: 60,
    ureaKgPerFeddan: 200,
    superPhosphateKgPerFeddan: 150,
    potassiumKgPerFeddan: 100,
    irrigationNote: "تنظيم الري وقت التزهير والعقد لتقليل تساقط الثمار.",
    storeQuery: "سماد",
  },
};

export default function CalculatorPage() {
  const [selectedCrop, setSelectedCrop] = useState("القمح");
  const [feddans, setFeddans] = useState(1);

  const plan = CROP_PLANS[selectedCrop];
  const area = Math.max(0.25, feddans);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F0E8]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-10 sm:px-8 lg:px-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2E3D21] text-[#F4F0E8]">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-[#1D221A]">
              حاسبة التسميد والتقاوي — معيار
            </h1>
            <p className="text-sm text-[#5C6454]">
              احسب احتياجات أرضك من التقاوي والأسمدة بدقة حسب المحصول والمساحة
              بالفدان
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Controls (5 cols) */}
          <div className="space-y-6 rounded-2xl border border-[#E2DDD2] bg-white p-6 lg:col-span-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#1D221A]">
                1. اختر المحصول
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.keys(CROP_PLANS).map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCrop(c)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                      selectedCrop === c
                        ? "border-[#2E3D21] bg-[#2E3D21] text-[#F4F0E8]"
                        : "border-[#E2DDD2] bg-[#F4F0E8] text-[#1D221A] hover:border-[#2E3D21]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#1D221A]">
                2. مساحة الأرض (بالفدان)
              </label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                value={feddans}
                onChange={(e) => setFeddans(Number(e.target.value) || 0.25)}
                className="w-full rounded-xl border border-[#C9C2B2] px-4 py-3 text-lg font-extrabold text-[#2E3D21] focus:border-[#2E3D21] focus:outline-none"
              />
              <div className="mt-2 flex gap-2">
                {[0.5, 1, 2, 5, 10].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setFeddans(v)}
                    className="rounded-lg border border-[#E2DDD2] bg-[#F4F0E8] px-3 py-1 text-xs font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
                  >
                    {v} فدان
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2E3D21]">
                <Droplets className="h-4 w-4" />
                <span>توصية الري لمحصول {plan.name}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5C6454]">
                {plan.irrigationNote}
              </p>
            </div>
          </div>

          {/* Results (7 cols) */}
          <div className="space-y-6 rounded-2xl border border-[#E2DDD2] bg-white p-6 lg:col-span-7">
            <div className="border-b border-[#E2DDD2] pb-4">
              <h2 className="text-2xl font-bold text-[#1D221A]">
                احتياجات {area} فدان من محصول {plan.name}
              </h2>
              <p className="text-xs text-[#5C6454]">
                تقديرات استرشادية قياسية لمتوسط الأراضي المصرية
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4">
                <span className="text-xs font-bold text-[#5C6454]">
                  التقاوي / الشتلات (للفدان)
                </span>
                <p className="mt-1 text-lg font-extrabold text-[#2E3D21]">
                  {plan.seedsPerFeddan}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4">
                <span className="text-xs font-bold text-[#5C6454]">
                  سماد متوازن NPK 20-20-20
                </span>
                <p className="mt-1 text-lg font-extrabold text-[#2E3D21]">
                  {Math.round(plan.npkKgPerFeddan * area)} كجم
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4">
                <span className="text-xs font-bold text-[#5C6454]">
                  سماد آزوتي (يوريا / نترات)
                </span>
                <p className="mt-1 text-lg font-extrabold text-[#2E3D21]">
                  {Math.round(plan.ureaKgPerFeddan * area)} كجم
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4">
                <span className="text-xs font-bold text-[#5C6454]">
                  سوبر فوسفات
                </span>
                <p className="mt-1 text-lg font-extrabold text-[#2E3D21]">
                  {Math.round(plan.superPhosphateKgPerFeddan * area)} كجم
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-4 sm:col-span-2">
                <span className="text-xs font-bold text-[#5C6454]">
                  سلفات بوتاسيوم
                </span>
                <p className="mt-1 text-lg font-extrabold text-[#2E3D21]">
                  {Math.round(plan.potassiumKgPerFeddan * area)} كجم
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/store?q=${encodeURIComponent(plan.storeQuery)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E3D21] px-6 py-3.5 text-sm font-bold text-[#F4F0E8] transition hover:bg-[#243019]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>اطلب مستلزمات {plan.name} من المتجر</span>
              </Link>
              <Link
                href="/expert"
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9C2B2] bg-[#F4F0E8] px-6 py-3.5 text-sm font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
              >
                <Sprout className="h-4 w-4 text-[#2E3D21]" />
                <span>تخصيص البرنامج مع الخبير</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
