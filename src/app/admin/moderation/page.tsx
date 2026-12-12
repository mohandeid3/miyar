"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { ShieldAlert, CheckCircle, Trash2, XCircle, ArrowRight } from "lucide-react";
import type { ReportItem } from "@/lib/db";

export default function ModerationQueuePage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch("/api/reports");
      if (res.ok) setReports(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function handleAction(
    id: number,
    status: "resolved" | "dismissed",
    removePost = false
  ) {
    await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, removePost }),
    });
    loadReports();
  }

  const pendingCount = reports.filter((r) => r.status === "pending").length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE] text-[#181D16]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25361B] text-[#E69D36]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#181D16]">
                قائمة المراجعة والبلاغات ({pendingCount} قيد المراجعة)
              </h1>
              <p className="text-xs text-[#5B6356]">
                مراجعة المحتوى المُبلّغ عنه، التوصيات غير الآمنة، وحماية المجتمع الزراعي
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9C2B2] bg-[#F6F4EE] px-4 py-2 text-xs font-bold text-[#181D16] hover:bg-[#EAE5DA]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للوحة الإدارة</span>
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#5B6356]">
            جاري تحميل البلاغات...
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E0D5] bg-white p-12 text-center">
            <CheckCircle className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-base font-extrabold text-[#181D16]">
              لا توجد بلاغات حاليًا
            </p>
            <p className="mt-1 text-xs text-[#5B6356]">
              المجتمع والمتجر يعملان بشكل سليم.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                        r.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : r.status === "resolved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {r.status === "pending"
                        ? "قيد المراجعة"
                        : r.status === "resolved"
                          ? "تم اتخاذ إجراء"
                          : "مرفوض"}
                    </span>
                    <span className="font-bold text-[#5B6356]">
                      النوع: {r.targetType}
                    </span>
                    <span className="text-[#5B6356]">• المبلّغ: {r.reporter}</span>
                    <span className="text-[#5B6356]">• {r.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-[#181D16]">
                    {r.targetTitle}
                  </p>
                  <p className="mt-1 text-xs text-rose-700">
                    السبب: {r.reason}
                  </p>
                </div>

                {r.status === "pending" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleAction(r.id, "resolved", true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف المحتوى وإغلاق</span>
                    </button>
                    <button
                      onClick={() => handleAction(r.id, "dismissed", false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] px-3.5 py-2 text-xs font-bold text-[#5B6356] hover:bg-[#F6F4EE]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>تجاهل البلاغ</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
