"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  ThumbsUp,
  Share2,
  Plus,
  Film,
  X,
  MessageCircle,
  Send,
  MoreHorizontal,
  Bookmark,
  Flag,
  Link2,
  PlusCircle,
  MinusCircle,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Play,
} from "lucide-react";
import { trackInterest } from "@/lib/personalization";
import type { Reel } from "@/lib/db";

export default function ReelsPage() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    avatar?: string;
  } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [activeCommentReelId, setActiveCommentReelId] = useState<number | null>(
    null
  );
  const [openMenuReelId, setOpenMenuReelId] = useState<number | null>(null);
  const [savedReelIds, setSavedReelIds] = useState<number[]>([]);
  const [commentText, setCommentText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [crop, setCrop] = useState("القمح");
  const [caption, setCaption] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoRatios, setVideoRatios] = useState<Record<number, number>>({});
  const [muted, setMuted] = useState(false);
  const [pausedReels, setPausedReels] = useState<Record<number, boolean>>({});
  const [progressMap, setProgressMap] = useState<Record<number, number>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  function togglePlay(reelId: number) {
    const v = videoRefs.current[reelId];
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});

  function scrollToReel(index: number) {
    const container = containerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(reels.length - 1, index));
    const target = container.querySelector<HTMLElement>(
      `[data-reel-index="${clamped}"]`
    );
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reels.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute("data-reel-index"));
          const reel = reels[idx];
          if (!reel) return;
          const video = videoRefs.current[reel.id];
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActiveIndex(idx);
            // Pause all other videos
            Object.entries(videoRefs.current).forEach(([id, v]) => {
              if (Number(id) !== reel.id && v && !v.paused) {
                v.pause();
              }
            });
            // Auto-play active video
            if (video) {
              video.play().catch(() => {
                video.muted = true;
                video.play().catch(() => {});
              });
            }
          } else if (video && !video.paused) {
            video.pause();
          }
        });
      },
      { root: container, threshold: 0.6 }
    );

    const items = container.querySelectorAll("[data-reel-index]");
    items.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [reels]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        scrollToReel(activeIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        scrollToReel(activeIndex - 1);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, reels.length]);

  async function loadReels() {
    const res = await fetch("/api/reels");
    setReels(await res.json());
  }

  useEffect(() => {
    loadReels();
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) setCurrentUser(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !videoUrl.trim()) return;
    await fetch("/api/reels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: currentUser.name,
        authorAvatar: currentUser.avatar,
        crop,
        caption,
        videoUrl: videoUrl.trim(),
      }),
    });
    setVideoUrl("");
    setCaption("");
    setShowAdd(false);
    loadReels();
  }

  async function handleLike(id: number) {
    await fetch("/api/reels", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadReels();
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCommentReelId || !commentText.trim()) return;
    await fetch("/api/reels", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: activeCommentReelId,
        action: "comment",
        author: currentUser?.name || "عضو في معيار",
        text: commentText.trim(),
      }),
    });
    setCommentText("");
    loadReels();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0B0C0A] text-white">
      <Navbar />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Right Sidebar (Facebook Reels Desktop Style) */}
        <aside className="hidden w-60 shrink-0 flex-col gap-1 border-l border-white/10 bg-[#0B0C0A] p-4 lg:flex">
          <h1 className="mb-3 px-3 text-xl font-extrabold text-white">ريلز</h1>
          <button
            type="button"
            onClick={() => scrollToReel(0)}
            className="flex items-center gap-3 rounded-xl bg-white/15 px-3 py-2.5 text-sm font-bold text-white"
          >
            <span>عناصر قد تعجبك</span>
          </button>
          <Link
            href="/community"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#B0B3B8] transition hover:bg-white/10 hover:text-white"
          >
            <span>أتابع</span>
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#B0B3B8] transition hover:bg-white/10 hover:text-white"
          >
            <span>الملف الشخصي</span>
          </Link>
        </aside>

        {/* Floating Up/Down Navigation */}
        {reels.length > 1 && (
          <div className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 flex-col gap-3 md:flex lg:left-8">
            <button
              onClick={() => scrollToReel(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="الفيديو السابق"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-md backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-30"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollToReel(activeIndex + 1)}
              disabled={activeIndex === reels.length - 1}
              aria-label="الفيديو التالي"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-md backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-30"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Snap-Scroll Reels Feed */}
        <div
          ref={containerRef}
          className="min-h-0 w-full flex-1 snap-y snap-mandatory overflow-y-scroll scroll-smooth"
        >
          {reels.map((reel, idx) => (
            <div
              key={reel.id}
              data-reel-index={idx}
              className="flex h-full w-full snap-start snap-always items-center justify-center gap-2 px-2 py-2 sm:gap-4 sm:px-4 sm:py-4"
            >
              {/* Video Card (Auto-adapts to exact video aspect ratio: 9:16, 4:5, 1:1, or 16:9) */}
              <div
                className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-[#E2DDD2] bg-black shadow-lg ${(() => {
                  const r = videoRatios[reel.id];
                  if (!r) {
                    return "aspect-[9/16] h-full max-h-[86dvh] max-w-[calc(100vw-80px)]";
                  }
                  if (r >= 1.2) {
                    return "aspect-video w-full max-h-[82dvh] max-w-[calc(100vw-80px)] sm:max-w-3xl";
                  }
                  if (r >= 0.88) {
                    return "aspect-square h-full max-h-[80dvh] max-w-[calc(100vw-80px)]";
                  }
                  if (r >= 0.68) {
                    return "aspect-[4/5] h-full max-h-[84dvh] max-w-[calc(100vw-80px)]";
                  }
                  return "aspect-[9/16] h-full max-h-[86dvh] max-w-[calc(100vw-80px)]";
                })()}`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[reel.id] = el;
                  }}
                  onLoadedMetadata={(e) => {
                    const { videoWidth, videoHeight } = e.currentTarget;
                    if (videoWidth && videoHeight) {
                      setVideoRatios((prev) => ({
                        ...prev,
                        [reel.id]: videoWidth / videoHeight,
                      }));
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    if (v.duration) {
                      setProgressMap((prev) => ({
                        ...prev,
                        [reel.id]: (v.currentTime / v.duration) * 100,
                      }));
                    }
                  }}
                  onPlay={() =>
                    setPausedReels((prev) => ({ ...prev, [reel.id]: false }))
                  }
                  onPause={() =>
                    setPausedReels((prev) => ({ ...prev, [reel.id]: true }))
                  }
                  onClick={() => togglePlay(reel.id)}
                  src={reel.videoUrl}
                  poster="/brand/hero-farm.jpg"
                  muted={muted}
                  playsInline
                  loop
                  className="h-full w-full cursor-pointer object-contain"
                />

                {/* Top-Right Mute/Unmute Button (Facebook Reels Style) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMuted((m) => !m);
                  }}
                  aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
                  className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70"
                >
                  {muted ? (
                    <VolumeX className="h-5 w-5" />
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </button>

                {/* Center Play Indicator when Paused */}
                {pausedReels[reel.id] && (
                  <button
                    type="button"
                    onClick={() => togglePlay(reel.id)}
                    aria-label="تشغيل الفيديو"
                    className="absolute inset-0 z-10 flex items-center justify-center bg-black/15"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                      <Play className="h-8 w-8 fill-white" />
                    </span>
                  </button>
                )}

                {/* Bottom Overlay inside Video */}
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 pt-12 pb-6">
                  <div className="pointer-events-auto flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 bg-[#2E3D21] text-xs font-bold text-white">
                      {reel.author.charAt(0)}
                    </div>
                    <Link
                      href={`/profile/${encodeURIComponent(reel.author)}`}
                      className="text-sm font-extrabold text-white hover:underline"
                    >
                      {reel.author}
                    </Link>
                    <span className="rounded-full bg-[#E69D36] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1D221A]">
                      {reel.crop}
                    </span>
                  </div>
                  <p className="pointer-events-auto mt-2 text-sm text-[#EAE5DA]">
                    {reel.caption}
                  </p>
                </div>

                {/* Thin Facebook-style Bottom Progress Bar */}
                <div
                  dir="ltr"
                  onClick={(e) => {
                    const v = videoRefs.current[reel.id];
                    if (!v || !v.duration) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / rect.width)
                    );
                    v.currentTime = pct * v.duration;
                  }}
                  className="absolute right-0 bottom-0 left-0 z-20 h-1.5 cursor-pointer bg-white/25"
                >
                  <div
                    style={{ width: `${progressMap[reel.id] || 0}%` }}
                    className="h-full bg-white transition-[width] duration-100"
                  />
                </div>
              </div>

              {/* External Left Action Column (Exact Facebook Reels Style) */}
              <div className="flex flex-col items-center gap-4 self-end pb-8">
                <button
                  onClick={() => handleLike(reel.id)}
                  className="flex flex-col items-center gap-1 text-[#1D221A] hover:text-[#2E3D21]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2DDD2] bg-white shadow-xs">
                    <ThumbsUp className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold">{reel.likes}</span>
                </button>

                <button
                  onClick={() => setActiveCommentReelId(reel.id)}
                  className="flex flex-col items-center gap-1 text-[#1D221A] hover:text-[#2E3D21]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2DDD2] bg-white shadow-xs">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold">
                    {reel.comments?.length || 0}
                  </span>
                </button>

                <button
                  onClick={() =>
                    navigator.clipboard?.writeText(window.location.href)
                  }
                  className="flex flex-col items-center gap-1 text-[#1D221A] hover:text-[#2E3D21]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2DDD2] bg-white shadow-xs">
                    <Share2 className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold">مشاركة</span>
                </button>

                {/* Three-Dots Menu (Exact Facebook Reels Style) */}
                <div className="relative">
                  <button
                    onClick={() =>
                      setOpenMenuReelId((cur) =>
                        cur === reel.id ? null : reel.id
                      )
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2DDD2] bg-white text-[#1D221A] shadow-xs hover:text-[#2E3D21]"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>

                  {openMenuReelId === reel.id && (
                    <>
                      <div
                        onClick={() => setOpenMenuReelId(null)}
                        className="fixed inset-0 z-20"
                      />
                      <div className="absolute bottom-14 left-0 z-30 w-60 overflow-hidden rounded-2xl border border-[#E2DDD2] bg-white py-2 text-[#1D221A] shadow-2xl">
                        <button
                          onClick={() => {
                            trackInterest(reel.crop, 4);
                            setOpenMenuReelId(null);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-right text-xs font-bold hover:bg-[#F4F0E8]"
                        >
                          <PlusCircle className="h-4 w-4 text-[#2E3D21]" />
                          <span>مهتم (عرض مقاطع مشابهة)</span>
                        </button>
                        <button
                          onClick={() => setOpenMenuReelId(null)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-right text-xs font-bold hover:bg-[#F4F0E8]"
                        >
                          <MinusCircle className="h-4 w-4 text-[#5C6454]" />
                          <span>غير مهتم</span>
                        </button>
                        <div className="my-1 border-t border-gray-100" />
                        <button
                          onClick={() => {
                            setSavedReelIds((prev) =>
                              prev.includes(reel.id)
                                ? prev.filter((x) => x !== reel.id)
                                : [...prev, reel.id]
                            );
                            setOpenMenuReelId(null);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-right text-xs font-bold hover:bg-[#F4F0E8]"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              savedReelIds.includes(reel.id)
                                ? "fill-[#E69D36] text-[#E69D36]"
                                : "text-[#5C6454]"
                            }`}
                          />
                          <span>
                            {savedReelIds.includes(reel.id)
                              ? "إلغاء حفظ الريلز"
                              : "حفظ مقطع ريلز"}
                          </span>
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(window.location.href);
                            setOpenMenuReelId(null);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-right text-xs font-bold hover:bg-[#F4F0E8]"
                        >
                          <Link2 className="h-4 w-4 text-[#5C6454]" />
                          <span>نسخ الرابط</span>
                        </button>
                        <button
                          onClick={() => setOpenMenuReelId(null)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-right text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          <Flag className="h-4 w-4" />
                          <span>الإبلاغ عن مقطع ريلز</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Comments Modal */}
      {activeCommentReelId !== null && (
        <div
          onClick={() => setActiveCommentReelId(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white text-[#1D221A] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h2 className="text-sm font-extrabold">التعليقات</h2>
              <button
                type="button"
                onClick={() => setActiveCommentReelId(null)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-72 space-y-2.5 overflow-y-auto p-4">
              {(
                reels.find((r) => r.id === activeCommentReelId)?.comments || []
              ).length === 0 ? (
                <p className="py-6 text-center text-xs text-[#5C6454]">
                  لا توجد تعليقات بعد — كن أول من يعلّق!
                </p>
              ) : (
                reels
                  .find((r) => r.id === activeCommentReelId)
                  ?.comments?.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[#F4F0E8] px-3.5 py-2 text-xs"
                    >
                      <span className="font-bold text-[#2E3D21]">
                        {c.author}:{" "}
                      </span>
                      <span>{c.text}</span>
                    </div>
                  ))
              )}
            </div>
            <form
              onSubmit={handleComment}
              className="flex gap-2 border-t border-gray-100 p-3"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="اكتب تعليقاً..."
                className="flex-1 rounded-full bg-[#F0F2F5] px-4 py-2 text-xs focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2E3D21] text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {showAdd && (
        <div
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdd}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-[#1D221A]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">نشر فيديو قصير (Reel)</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="file"
              accept="video/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const formData = new FormData();
                formData.append("file", file);
                const res = await fetch("/api/upload", {
                  method: "POST",
                  body: formData,
                });
                if (res.ok) {
                  const data = await res.json();
                  setVideoUrl(data.url);
                }
              }}
              className="w-full rounded-xl border border-dashed border-[#2E3D21] bg-[#F4F0E8] px-3.5 py-2.5 text-xs font-bold"
            />
            <input
              type="text"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="أو الصق رابط الفيديو (MP4)"
              className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
            />
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
            >
              <option value="القمح">القمح</option>
              <option value="الطماطم">الطماطم</option>
              <option value="البطاطس">البطاطس</option>
              <option value="أنظمة ري">أنظمة ري</option>
              <option value="عام">عام</option>
            </select>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="وصف الفيديو..."
              className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#2E3D21] py-3 text-sm font-bold text-[#F4F0E8]"
            >
              نشر الآن
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
