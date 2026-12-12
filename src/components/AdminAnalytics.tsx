"use client";

import { useState, useEffect } from "react";
import { Activity, Eye, Users, RefreshCw, Globe } from "lucide-react";

interface AnalyticsData {
  totalViews: number;
  uniqueVisitors: number;
  activeNow: number;
  topPages: { path: string; views: number }[];
  recentEvents: { path: string; time: string }[];
}

function formatPageName(path: string) {
  if (path === "/") return "الصفحة الرئيسية (/)";
  if (path === "/store") return "المتجر الزراعي (/store)";
  if (path.startsWith("/store/")) return `صفحة منتج (${path.replace("/store/", "")})`;
  if (path === "/expert") return "الاستشارات الزراعية (/expert)";
  if (path === "/articles") return "مكتبة المقالات (/articles)";
  if (path.startsWith("/articles/")) return `مقال (${path.replace("/articles/", "")})`;
  if (path === "/calculator") return "حاسبة التسميد (/calculator)";
  if (path === "/weather") return "الطقس الزراعي (/weather)";
  if (path === "/community") return "المجتمع الزراعي (/community)";
  if (path === "/orders") return "تتبع الطلبات (/orders)";
  return path;
}

export function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadAnalytics() {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics");
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-12 text-center text-sm text-[#5B6356]">
        جاري تحميل إحصائيات الزوار...
      </div>
    );
  }

  if (!data) return null;

  const maxViews = Math.max(1, data.topPages[0]?.views || 1);

  return (
    <div className="space-y-6">
      {/* Live Stats Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6356]">
              المتواجدون الآن (آخر 5 دقائق)
            </span>
            <span className="flex h-3 w-3 items-center justify-center">
              <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
            </span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {data.activeNow} زائر
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6356]">
              إجمالي زيارات الصفحات
            </span>
            <Eye className="h-4 w-4 text-[#25361B]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#181D16]">
            {data.totalViews}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6356]">
              الزوار الفريدون
            </span>
            <Users className="h-4 w-4 text-[#E69D36]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#181D16]">
            {data.uniqueVisitors}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Top Visited Pages */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xs xl:col-span-7">
          <div className="mb-5 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#25361B]" />
              <h3 className="text-base font-extrabold text-[#181D16]">
                أكثر الصفحات زيارة على الموقع
              </h3>
            </div>
            <button
              onClick={loadAnalytics}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C9C2B2] px-3 py-1.5 text-xs font-bold text-[#181D16] hover:bg-[#F6F4EE]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>تحديث</span>
            </button>
          </div>

          {data.topPages.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5B6356]">
              تصفح صفحات الموقع الآن وستظهر الإحصائيات هنا فوراً!
            </p>
          ) : (
            <div className="space-y-4">
              {data.topPages.map((p) => {
                const pct = Math.round((p.views / maxViews) * 100);
                return (
                  <div key={p.path}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="truncate text-[#181D16]">
                        {formatPageName(p.path)}
                      </span>
                      <span className="shrink-0 text-[#25361B]">
                        {p.views} زيارة
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                      <div
                        className="h-full rounded-full bg-[#25361B] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Activity Feed */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xs xl:col-span-5">
          <div className="mb-5 flex items-center gap-2 border-b border-[#E5E0D5] pb-3">
            <Activity className="h-5 w-5 text-[#E69D36]" />
            <h3 className="text-base font-extrabold text-[#181D16]">
              سجل النشاط الحي
            </h3>
          </div>

          {data.recentEvents.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5B6356]">
              لا يوجد نشاط مسجل بعد.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.recentEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE]/50 px-3 py-2 text-xs"
                >
                  <span className="truncate font-bold text-[#181D16]">
                    {formatPageName(ev.path)}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#5B6356]">
                    {ev.time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
