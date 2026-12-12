"use client";

import { useEffect, Suspense } from "react";
import { usePathname } from "next/navigation";

export function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}

function AnalyticsTrackerInner() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    let visitorId = "";
    try {
      visitorId = localStorage.getItem("maasara_vid") || "";
      if (!visitorId) {
        visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem("maasara_vid", visitorId);
      }
    } catch {
      visitorId = "anon";
    }

    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, visitorId }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
