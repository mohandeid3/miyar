"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { StoriesBar } from "@/components/StoriesBar";
import {
  MessageCircle,
  Share2,
  Image as ImageIcon,
  Globe,
  Send,
  Sprout,
  ShoppingBag,
  Calculator,
  X,
  Search,
  Bookmark,
  ThumbsUp,
  Heart,
  Trash2,
  Flag,
  MoreHorizontal,
  Link2,
  Users,
  Phone,
  Home,
  Film,
  Store,
} from "lucide-react";
import type { CommunityPost, Product } from "@/lib/db";
import {
  getInterests,
  trackInterest,
  scorePostForUser,
} from "@/lib/personalization";

const TOPICS = ["الكل", "القمح", "الطماطم", "البطاطس", "الموالح", "عام"];

const ONLINE_EXPERTS = [
  { name: "م. طارق السعيد", specialty: "محاصيل حقلية" },
  { name: "م. سارة حسن", specialty: "خضروات وصوب" },
  { name: "د. كريم المنشاوي", specialty: "وقاية نباتات" },
  { name: "م. أحمد الجندي", specialty: "أنظمة ري وتسميد" },
];

function formatTimeAgo(timestamp?: number, fallback?: string) {
  if (!timestamp) return fallback || "";
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return "الآن";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `منذ ${diffMin} د`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} س`;
  const diffDay = Math.floor(diffHr / 24);
  return `منذ ${diffDay} يوم`;
}

export default function CommunityPage() {
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: string;
    avatar?: string;
    following?: string[];
  } | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [storeProducts, setStoreProducts] = useState<Product[]>([]);
  const [feedMode, setFeedMode] = useState<"foryou" | "following">("foryou");
  const [taggedProductId, setTaggedProductId] = useState<string>("");
  const [reportedIds, setReportedIds] = useState<number[]>([]);
  const [activeTopic, setActiveTopic] = useState("الكل");
  const [search, setSearch] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>([]);

  const [author, setAuthor] = useState("");
  const [crop, setCrop] = useState("القمح");
  const [content, setContent] = useState("");
  const [imagesPreview, setImagesPreview] = useState<string[]>([]);
  const [userReactions, setUserReactions] = useState<
    Record<number, "like" | "helpful" | "love">
  >({});
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [shareModalPost, setShareModalPost] = useState<CommunityPost | null>(
    null
  );
  const [shareNote, setShareNote] = useState("");
  const [shareTarget, setShareTarget] = useState("صفحتي الشخصية");
  const [sharing, setSharing] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadPosts() {
    const res = await fetch("/api/community");
    setPosts(await res.json());
  }

  const [postTemplate, setPostTemplate] = useState<
    "منشور عام" | "سؤال زراعي" | "تجربة حقلية" | "مشكلة محصول"
  >("منشور عام");
  const [hiddenPostIds, setHiddenPostIds] = useState<number[]>([]);
  const [blockedAuthors, setBlockedAuthors] = useState<string[]>([]);

  async function reportPost(post: CommunityPost) {
    await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "post",
        targetId: String(post.id),
        targetTitle: post.content.slice(0, 60) || "منشور في المجتمع",
        reporter: currentUser?.name || "عضو في معيار",
        reason: "محتوى مخالف أو توصية غير آمنة",
      }),
    });
    setHiddenPostIds((prev) => [...prev, post.id]);
    alert("تم إرسال البلاغ للإدارة وإخفاء المنشور.");
  }

  useEffect(() => {
    loadPosts();
    fetch("/api/products")
      .then((r) => r.json())
      .then((data: Product[]) => setStoreProducts(data.slice(0, 40)))
      .catch(() => {});
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) {
        const u = JSON.parse(saved);
        setCurrentUser(u);
        if (u.name) setAuthor(u.name);
      }
      const savedP = localStorage.getItem("maasara_saved_posts");
      if (savedP) setSavedIds(JSON.parse(savedP));
      const savedR = localStorage.getItem("maasara_user_reactions");
      if (savedR) setUserReactions(JSON.parse(savedR));
    } catch {
      // ignore
    }
  }, []);

  function toggleSave(postId: number) {
    setSavedIds((prev) => {
      const next = prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId];
      try {
        localStorage.setItem("maasara_saved_posts", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function handlePhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 4);
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setImagesPreview((prev) => [...prev.slice(0, 3), data.url]);
      }
    }
  }

  async function handleNewPost(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() && imagesPreview.length === 0) return;
    trackInterest(crop, 3);
    const taggedObj = storeProducts.find(
      (p) => String(p.id) === taggedProductId
    );
    await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: currentUser?.name || author.trim() || "مزارع في معيار",
        authorAvatar: currentUser?.avatar,
        role: currentUser?.role || "عضو في مجتمع معيار",
        crop,
        title: postTemplate === "منشور عام" ? "" : postTemplate,
        content,
        images: imagesPreview,
        taggedProduct: taggedObj
          ? {
              id: taggedObj.id,
              slug: taggedObj.slug,
              name: taggedObj.name,
              price: taggedObj.price,
              sku: taggedObj.sku,
              image_filename: taggedObj.image_filename,
            }
          : undefined,
      }),
    });
    const firstVideo = imagesPreview.find(
      (src) =>
        src.startsWith("data:video/") ||
        /\.(mp4|webm|mov)(\?|$)/i.test(src)
    );
    if (firstVideo) {
      await fetch("/api/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUser?.name || author.trim() || "مزارع في معيار",
          crop,
          caption: content.trim() || "مقطع فيديو زراعي",
          videoUrl: firstVideo,
        }),
      });
    }
    setContent("");
    setImagesPreview([]);
    setTaggedProductId("");
    loadPosts();
  }

  async function handleReact(
    postId: number,
    reactionType: "like" | "helpful" | "love"
  ) {
    const prevReaction = userReactions[postId] || null;
    const nextMap = { ...userReactions };
    if (prevReaction === reactionType) {
      delete nextMap[postId];
    } else {
      nextMap[postId] = reactionType;
    }
    setUserReactions(nextMap);
    try {
      localStorage.setItem("maasara_user_reactions", JSON.stringify(nextMap));
    } catch {
      // ignore
    }

    const postObj = posts.find((p) => p.id === postId);
    if (postObj) trackInterest(postObj.crop, 3);

    await fetch("/api/community", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId,
        action: "react",
        reactionType,
        prevReaction,
      }),
    });
    loadPosts();
  }

  async function handleReply(postId: number) {
    const text = (replyText[postId] || "").trim();
    if (!text) return;
    const postObj = posts.find((p) => p.id === postId);
    if (postObj) trackInterest(postObj.crop, 3);

    await fetch("/api/community", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId,
        author: currentUser?.name || author.trim() || "مهندس / مزارع",
        authorAvatar: currentUser?.avatar,
        text,
      }),
    });
    setReplyText((prev) => ({ ...prev, [postId]: "" }));
    loadPosts();
  }

  async function handleReportPost(postId: number) {
    setReportedIds((prev) => [...prev, postId]);
    const postObj = posts.find((p) => p.id === postId);
    if (postObj) trackInterest(postObj.crop, 3);

    await fetch("/api/community", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, action: "report" }),
    });
  }

  async function handleDeletePost(postId: number) {
    await fetch(`/api/community?id=${postId}`, { method: "DELETE" });
    loadPosts();
  }

  function handleShare(post: CommunityPost) {
    setShareModalPost(post);
    setShareNote("");
    setShareTarget("صفحتي الشخصية");
  }

  async function submitShare(e: React.FormEvent) {
    e.preventDefault();
    if (!shareModalPost) return;
    if (!currentUser) {
      alert("يرجى تسجيل الدخول أولاً لمشاركة المنشور");
      return;
    }
    setSharing(true);
    try {
      const targetCrop =
        shareTarget === "صفحتي الشخصية" ? shareModalPost.crop : shareTarget;

      const origImages =
        shareModalPost.images && shareModalPost.images.length > 0
          ? shareModalPost.images
          : shareModalPost.image
          ? [shareModalPost.image]
          : shareModalPost.sharedFrom?.images || [];

      trackInterest(targetCrop, 3);

      await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUser.name,
          authorAvatar: currentUser.avatar,
          role: currentUser.role,
          crop: targetCrop,
          content: shareNote.trim(),
          sharedFrom: {
            author:
              shareModalPost.sharedFrom?.author || shareModalPost.author,
            authorAvatar:
              shareModalPost.sharedFrom?.authorAvatar ||
              shareModalPost.authorAvatar,
            content:
              shareModalPost.sharedFrom?.content || shareModalPost.content,
            createdAt:
              shareModalPost.sharedFrom?.createdAt || shareModalPost.createdAt,
            images: origImages,
          },
          taggedProduct: shareModalPost.taggedProduct,
        }),
      });
      setShareModalPost(null);
      loadPosts();
    } finally {
      setSharing(false);
    }
  }

  const interestsMap = getInterests();
  const followingList = currentUser?.following || [];

  const filteredPosts = posts
    .filter((p) => {
      if (feedMode === "following") {
        if (!followingList.includes(p.author)) return false;
      }
      if (onlySaved && !savedIds.includes(p.id)) return false;
      const matchTopic = activeTopic === "الكل" || p.crop === activeTopic;
      const q = search.trim();
      const matchSearch =
        !q ||
        p.content.includes(q) ||
        p.author.includes(q) ||
        p.crop.includes(q) ||
        (p.title && p.title.includes(q));
      return matchTopic && matchSearch;
    })
    .sort((a, b) => {
      if (feedMode !== "foryou") return 0;
      const scoreA = scorePostForUser(
        a as CommunityPost & { timestamp?: number },
        interestsMap,
        followingList
      );
      const scoreB = scorePostForUser(
        b as CommunityPost & { timestamp?: number },
        interestsMap,
        followingList
      );
      return scoreB - scoreA;
    });

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE] text-[#181D16]">
      <Navbar />

      {/* Miyar Community Sub-Navigation Bar */}
      <div className="sticky top-16 z-30 border-b border-[#E5E0D5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-3 sm:px-6">
          {/* Right: Community Search */}
          <div className="relative w-52 sm:w-72">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8275]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث في مجتمع معيار..."
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#F6F4EE] py-2 pr-10 pl-4 text-xs font-medium text-[#181D16] focus:border-[#25361B] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Center: 4 Clean Icon Tabs */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              onClick={() => {
                setActiveTopic("الكل");
                setOnlySaved(false);
              }}
              title="آخر المنشورات"
              className={`flex h-12 w-12 items-center justify-center border-b-2 transition sm:w-16 ${
                !onlySaved
                  ? "border-[#25361B] text-[#25361B]"
                  : "border-transparent text-[#5B6356] hover:bg-[#F6F4EE]"
              }`}
            >
              <Home className="h-5 w-5" />
            </button>

            <Link
              href="/reels"
              title="فيديوهات الريلز"
              className="flex h-12 w-12 items-center justify-center border-b-2 border-transparent text-[#5B6356] transition hover:bg-[#F6F4EE] hover:text-[#25361B] sm:w-16"
            >
              <Film className="h-5 w-5" />
            </Link>

            <Link
              href="/groups"
              title="المجموعات المتخصصة"
              className="flex h-12 w-12 items-center justify-center border-b-2 border-transparent text-[#5B6356] transition hover:bg-[#F6F4EE] hover:text-[#25361B] sm:w-16"
            >
              <Users className="h-5 w-5" />
            </Link>

            <Link
              href="/store"
              title="متجر معيار"
              className="flex h-12 w-12 items-center justify-center border-b-2 border-transparent text-[#5B6356] transition hover:bg-[#F6F4EE] hover:text-[#25361B] sm:w-16"
            >
              <Store className="h-5 w-5" />
            </Link>
          </div>

          {/* Left: Quick Saved Filter */}
          <div className="hidden items-center gap-2 sm:flex">
            <button
              onClick={() => setOnlySaved((v) => !v)}
              title="المحفوظات"
              className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                onlySaved
                  ? "bg-[#25361B] text-[#F6F4EE]"
                  : "border border-[#E5E0D5] bg-[#F6F4EE] text-[#181D16] hover:border-[#25361B]"
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span>المحفوظات ({savedIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-6 px-3 py-5 sm:px-6 lg:grid-cols-[270px_minmax(0,680px)_270px] lg:justify-between xl:grid-cols-[300px_minmax(0,680px)_300px]">
        {/* RIGHT SIDEBAR */}
        <aside className="hidden space-y-4 lg:block">
          <div className="sticky top-22 space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#E2DDD2] bg-white shadow-xs">
              <div className="relative h-24 w-full bg-[#25361B]">
                <img
                  src="/brand/hero-farm.jpg"
                  alt="غلاف مجتمع معيار"
                  className="h-full w-full object-cover opacity-85"
                />
              </div>
              <div className="p-4">
                <h1 className="text-lg font-extrabold text-[#1D221A]">
                  مجتمع مزارعي معيار
                </h1>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#5C6454]">
                  <Globe className="h-3.5 w-3.5 text-[#25361B]" />
                  مجموعة عامة • +12.4 ألف مزارع ومهندس
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white p-3 shadow-xs">
              <p className="mb-2 px-2 text-xs font-bold text-[#65676B]">
                تصفية حسب المحصول
              </p>
              <div className="space-y-1">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setActiveTopic(t);
                      setOnlySaved(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      activeTopic === t && !onlySaved
                        ? "bg-[#EAE5DA] text-[#25361B]"
                        : "text-[#050505] hover:bg-[#F6F4EE]"
                    }`}
                  >
                    <Sprout className="h-4 w-4 text-[#25361B]" />
                    <span>{t === "الكل" ? "آخر المنشورات" : t}</span>
                  </button>
                ))}
                <button
                  onClick={() => setOnlySaved((v) => !v)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    onlySaved
                      ? "bg-[#EAE5DA] text-[#25361B]"
                      : "text-[#050505] hover:bg-[#F6F4EE]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bookmark className="h-4 w-4 text-[#E69D36]" />
                    <span>المنشورات المحفوظة</span>
                  </span>
                  <span className="text-xs font-bold">{savedIds.length}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white p-3 shadow-xs">
              <p className="mb-2 px-2 text-xs font-bold text-[#65676B]">
                اختصارات سريعة
              </p>
              <Link
                href="/reels"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#F6F4EE]"
              >
                <Sprout className="h-4 w-4 text-[#E69D36]" />
                <span>فيديوهات الريلز</span>
              </Link>
              <Link
                href="/groups"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#F6F4EE]"
              >
                <Sprout className="h-4 w-4 text-[#25361B]" />
                <span>المجموعات المتخصصة</span>
              </Link>
              <Link
                href="/store"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#F6F4EE]"
              >
                <ShoppingBag className="h-4 w-4 text-[#25361B]" />
                <span>متجر معيار (400 منتج)</span>
              </Link>
              <Link
                href="/calculator"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#F6F4EE]"
              >
                <Calculator className="h-4 w-4 text-[#25361B]" />
                <span>حاسبة التسميد والتقاوي</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* CENTER FEED (6 cols) */}
        <main className="mx-auto w-full max-w-[680px] space-y-4">
          {/* Facebook-Style Stories Strip (24h) */}
          <StoriesBar currentUser={currentUser} />

          {/* For You / Following Feed Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-1.5 shadow-xs">
            <button
              onClick={() => setFeedMode("foryou")}
              className={`rounded-lg py-2 text-xs font-extrabold transition sm:text-sm ${
                feedMode === "foryou"
                  ? "bg-[#25361B] text-[#F4F0E8]"
                  : "text-[#5C6454] hover:bg-[#F4F0E8]"
              }`}
            >
              لك (For You)
            </button>
            <button
              onClick={() => setFeedMode("following")}
              className={`rounded-lg py-2 text-xs font-extrabold transition sm:text-sm ${
                feedMode === "following"
                  ? "bg-[#25361B] text-[#F4F0E8]"
                  : "text-[#5C6454] hover:bg-[#F4F0E8]"
              }`}
            >
              تتابعهم (Following)
            </button>
          </div>

          {/* Post Composer — Logged-in Accounts Only */}
          {currentUser ? (
            <form
              onSubmit={handleNewPost}
              className="rounded-2xl border border-[#E2DDD2] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center gap-3">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="h-11 w-11 shrink-0 rounded-full border border-[#E2DDD2] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25361B] text-sm font-bold text-white">
                    {currentUser.name.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-extrabold text-[#1D221A]">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] font-medium text-[#5C6454]">
                    {currentUser.role} • نشر عام
                  </p>
                </div>
              </div>

              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`بم تفكر يا ${currentUser.name.split(" ")[0]}؟ شارك سؤالاً أو تجربة أو صوراً لمحصولك...`}
                className="mt-4 w-full resize-none bg-transparent text-base leading-relaxed text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none"
              />

              {/* Multi-Image Preview Grid */}
              {imagesPreview.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {imagesPreview.map((img, i) => (
                    <div
                      key={i}
                      className="relative overflow-hidden rounded-xl border border-[#E2DDD2]"
                    >
                      <img
                        src={img}
                        alt="معاينة"
                        className="h-40 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setImagesPreview((prev) =>
                            prev.filter((_, idx) => idx !== i)
                          )
                        }
                        className="absolute left-2 top-2 rounded-full bg-black/60 p-1 text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] pt-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handlePhotos}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2DDD2] bg-[#F4F0E8]/70 px-3.5 py-2 text-xs font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
                  >
                    <ImageIcon className="h-4 w-4 text-[#25361B]" />
                    <span>إضافة صور / فيديو</span>
                  </button>

                  <select
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8]/70 px-3.5 py-2 text-xs font-bold text-[#1D221A] focus:border-[#25361B] focus:outline-none"
                  >
                    {TOPICS.filter((t) => t !== "الكل").map((t) => (
                      <option key={t} value={t}>
                        القسم: {t}
                      </option>
                    ))}
                  </select>

                  <select
                    value={taggedProductId}
                    onChange={(e) => setTaggedProductId(e.target.value)}
                    className="max-w-[200px] rounded-xl border border-[#E2DDD2] bg-[#F4F0E8]/70 px-3 py-2 text-xs font-bold text-[#25361B] focus:border-[#25361B] focus:outline-none"
                  >
                    <option value="">ربط منتج من المتجر (اختياري)</option>
                    {storeProducts.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name} ({p.price} ج.م)
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!content.trim() && imagesPreview.length === 0}
                  className="rounded-xl bg-[#25361B] px-7 py-2.5 text-sm font-bold text-[#F4F0E8] shadow-xs transition hover:bg-[#1B2813] disabled:opacity-40"
                >
                  نشر
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2DDD2] bg-white p-5 shadow-xs">
              <div>
                <p className="text-sm font-extrabold text-[#1D221A]">
                  النشر والتعليق متاح للأعضاء المسجلين فقط
                </p>
                <p className="mt-0.5 text-xs text-[#5C6454]">
                  سجّل دخولك أو أنشئ حساباً جديداً لتشارك بصورتك واسمك الحقيقي.
                </p>
              </div>
              <Link
                href="/login"
                className="rounded-lg bg-[#25361B] px-5 py-2.5 text-xs font-bold text-[#F4F0E8] hover:bg-[#1B2813]"
              >
                تسجيل الدخول / إنشاء حساب
              </Link>
            </div>
          )}

          {/* Posts Feed */}
          {filteredPosts.map((post) => {
            const isSaved = savedIds.includes(post.id);
            const postImages =
              post.images && post.images.length > 0
                ? post.images
                : post.image
                ? [post.image]
                : [];
            const r = post.reactions || {
              like: post.likes || 0,
              helpful: 0,
              love: 0,
            };

            return (
              <article key={post.id} className="rounded-xl bg-white shadow-xs">
                {/* Post Header */}
                <div className="flex items-center justify-between p-4 pb-2">
                  <div className="flex items-center gap-3">
                    {post.authorAvatar ? (
                      <img
                        src={post.authorAvatar}
                        alt={post.author}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25361B] text-sm font-bold text-white">
                        {post.author.charAt(0)}
                      </div>
                    )}
                    <div>
                      <Link
                        href={`/profile/${encodeURIComponent(post.author)}`}
                        className="text-sm font-bold text-[#050505] hover:underline"
                      >
                        {post.author}
                      </Link>
                      <p className="flex items-center gap-1 text-xs text-[#65676B]">
                        <span>
                          {formatTimeAgo(
                            (post as CommunityPost & { timestamp?: number })
                              .timestamp,
                            post.createdAt
                          )}
                        </span>
                        <span>•</span>
                        <Globe className="h-3 w-3" />
                      </p>
                    </div>
                  </div>
                  <div className="relative flex items-center gap-2">
                    <span className="rounded-full bg-[#EAE5DA] px-3 py-1 text-xs font-bold text-[#25361B]">
                      {post.crop}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((cur) => (cur === post.id ? null : post.id))
                      }
                      title="خيارات المنشور"
                      className="rounded-full p-1.5 text-[#5C6454] hover:bg-[#F6F4EE]"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>

                    {openMenuId === post.id && (
                      <>
                        <div
                          onClick={() => setOpenMenuId(null)}
                          className="fixed inset-0 z-20"
                        />
                        <div className="absolute left-0 top-10 z-30 w-52 overflow-hidden rounded-xl border border-[#E2DDD2] bg-white py-1.5 shadow-xl">
                          <button
                            onClick={() => {
                              toggleSave(post.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1D221A] hover:bg-[#F4F0E8]"
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                isSaved
                                  ? "fill-[#E69D36] text-[#E69D36]"
                                  : "text-[#5C6454]"
                              }`}
                            />
                            <span>
                              {isSaved ? "إلغاء حفظ المنشور" : "حفظ المنشور"}
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              handleReportPost(post.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1D221A] hover:bg-[#F4F0E8]"
                          >
                            <Flag
                              className={`h-4 w-4 ${
                                reportedIds.includes(post.id)
                                  ? "text-red-600"
                                  : "text-[#5C6454]"
                              }`}
                            />
                            <span>
                              {reportedIds.includes(post.id)
                                ? "تم الإبلاغ عن المنشور"
                                : "الإبلاغ عن منشور"}
                            </span>
                          </button>

                          {currentUser && currentUser.name === post.author && (
                            <button
                              onClick={() => {
                                handleDeletePost(post.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2.5 border-t border-gray-100 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>حذف المنشور</span>
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Post Body */}
                <div className="px-4 py-2">
                  {post.title && (
                    <h2 className="mb-1 text-base font-bold text-[#050505]">
                      {post.title}
                    </h2>
                  )}
                  {post.content && (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#050505]">
                      {post.content}
                    </p>
                  )}
                </div>

                {/* Nested Embedded Shared Post Card (Facebook-Style) */}
                {post.sharedFrom && (
                  <div className="mx-4 my-2 overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <div className="flex items-center gap-2.5 p-3 pb-2">
                      {post.sharedFrom.authorAvatar ? (
                        <img
                          src={post.sharedFrom.authorAvatar}
                          alt={post.sharedFrom.author}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25361B] text-xs font-bold text-white">
                          {post.sharedFrom.author.charAt(0)}
                        </div>
                      )}
                      <div>
                        <Link
                          href={`/profile/${encodeURIComponent(
                            post.sharedFrom.author
                          )}`}
                          className="text-xs font-bold text-[#050505] hover:underline"
                        >
                          {post.sharedFrom.author}
                        </Link>
                        <p className="flex items-center gap-1 text-[11px] text-[#65676B]">
                          <span>{post.sharedFrom.createdAt}</span>
                          <span>•</span>
                          <Globe className="h-2.5 w-2.5" />
                        </p>
                      </div>
                    </div>

                    {post.sharedFrom.content && (
                      <p className="whitespace-pre-line px-3 pb-3 text-xs leading-relaxed text-[#050505]">
                        {post.sharedFrom.content}
                      </p>
                    )}

                    {post.sharedFrom.images &&
                      post.sharedFrom.images.length > 0 && (
                        <div
                          className={`grid gap-1 bg-black/5 ${
                            post.sharedFrom.images.length > 1
                              ? "grid-cols-2"
                              : "grid-cols-1"
                          }`}
                        >
                          {post.sharedFrom.images.map((src, idx) =>
                            src.startsWith("data:video/") ||
                            /\.(mp4|webm|mov)(\?|$)/i.test(src) ? (
                              <video
                                key={idx}
                                src={src}
                                controls
                                playsInline
                                className={`w-full bg-black object-contain ${
                                  post.sharedFrom!.images!.length > 1
                                    ? "h-52"
                                    : "max-h-[400px]"
                                }`}
                              />
                            ) : (
                              <img
                                key={idx}
                                src={src}
                                alt="صورة المنشور المشارك"
                                onClick={() => setLightboxImg(src)}
                                className={`w-full cursor-zoom-in object-cover ${
                                  post.sharedFrom!.images!.length > 1
                                    ? "h-52"
                                    : "max-h-[400px] object-contain"
                                }`}
                              />
                            )
                          )}
                        </div>
                      )}
                  </div>
                )}

                {/* Multi-Photo Grid */}
                {postImages.length > 0 && (
                  <div
                    className={`mt-2 grid gap-1 bg-black/5 ${
                      postImages.length > 1 ? "grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {postImages.map((src, idx) =>
                      src.startsWith("data:video/") ||
                      /\.(mp4|webm|mov)(\?|$)/i.test(src) ? (
                        <video
                          key={idx}
                          src={src}
                          controls
                          playsInline
                          className={`w-full bg-black object-contain ${
                            postImages.length > 1 ? "h-60" : "max-h-[460px]"
                          }`}
                        />
                      ) : (
                        <img
                          key={idx}
                          src={src}
                          alt="صورة المنشور"
                          onClick={() => setLightboxImg(src)}
                          className={`w-full cursor-zoom-in object-cover ${
                            postImages.length > 1
                              ? "h-60"
                              : "max-h-[460px] object-contain"
                          }`}
                        />
                      )
                    )}
                  </div>
                )}

                {/* Tagged Store Product Card (Integrated Social Commerce!) */}
                {post.taggedProduct && (
                  <div className="mx-4 my-3">
                    <Link
                      href={`/store/${post.taggedProduct.slug}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2DDD2] bg-[#F4F0E8] p-3 transition hover:border-[#25361B]"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            post.taggedProduct.sku
                              ? `/packets/${post.taggedProduct.sku}-front.png`
                              : `/images/${post.taggedProduct.image_filename}`
                          }
                          alt={post.taggedProduct.name}
                          className="h-14 w-12 rounded-lg bg-white object-contain p-1"
                        />
                        <div>
                          <span className="text-[10px] font-bold text-[#25361B]">
                            منتج مرتبط من متجر معيار
                          </span>
                          <p className="text-sm font-extrabold text-[#1D221A]">
                            {post.taggedProduct.name}
                          </p>
                          <p className="text-xs font-extrabold text-[#25361B]">
                            {post.taggedProduct.price} ج.م
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#25361B] px-3.5 py-2 text-xs font-bold text-[#F4F0E8]">
                        اطلب الآن
                      </span>
                    </Link>
                  </div>
                )}

                {/* Minimal Icon-Only Action Bar */}
                <div className="mx-4 flex items-center justify-between border-y border-gray-100 py-2.5 text-[#5C6454]">
                  <div className="flex items-center gap-5">
                    <button
                      onClick={() => handleReact(post.id, "like")}
                      title="أعجبني"
                      className={`inline-flex items-center gap-1.5 transition hover:text-[#25361B] ${
                        userReactions[post.id] === "like"
                          ? "text-[#25361B]"
                          : "text-[#5C6454]"
                      }`}
                    >
                      <ThumbsUp
                        className={`h-5 w-5 ${
                          userReactions[post.id] === "like"
                            ? "fill-[#25361B]"
                            : ""
                        }`}
                      />
                      {r.like > 0 && (
                        <span className="text-xs font-bold">{r.like}</span>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        const el = document.getElementById(
                          `comment-input-${post.id}`
                        );
                        el?.focus();
                      }}
                      title="تعليق"
                      className="inline-flex items-center gap-1.5 transition hover:text-[#25361B]"
                    >
                      <MessageCircle className="h-5 w-5" />
                      {post.replies.length > 0 && (
                        <span className="text-xs font-bold">
                          {post.replies.length}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => handleShare(post)}
                      title="مشاركة"
                      className="inline-flex items-center gap-1.5 transition hover:text-[#25361B]"
                    >
                      <Share2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-3 p-4">
                  {post.replies.map((r) => (
                    <div key={r.id} className="flex items-start gap-2">
                      {r.authorAvatar ? (
                        <img
                          src={r.authorAvatar}
                          alt={r.author}
                          className="h-8 w-8 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAE5DA] text-xs font-bold text-[#25361B]">
                          {r.author.charAt(0)}
                        </div>
                      )}
                      <div className="rounded-2xl bg-[#F6F4EE] px-3.5 py-2 text-xs">
                        <p className="font-bold text-[#050505]">{r.author}</p>
                        <p className="mt-0.5 leading-relaxed text-[#050505]">
                          {r.text}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* Write a Comment — Logged-in Only */}
                  {currentUser ? (
                    <div className="flex items-center gap-2 pt-1">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="h-8 w-8 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25361B] text-xs font-bold text-white">
                          {currentUser.name.charAt(0)}
                        </div>
                      )}
                      <div className="flex flex-1 items-center rounded-full bg-[#F6F4EE] px-3.5 py-1.5">
                        <input
                          id={`comment-input-${post.id}`}
                          type="text"
                          value={replyText[post.id] || ""}
                          onChange={(e) =>
                            setReplyText((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleReply(post.id);
                          }}
                          placeholder="اكتب تعليقاً..."
                          className="flex-1 bg-transparent text-xs focus:outline-none"
                        />
                        <button
                          onClick={() => handleReply(post.id)}
                          className="text-[#25361B] hover:opacity-80"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-1 text-center text-xs text-[#5C6454]">
                      <Link
                        href="/login"
                        className="font-bold text-[#25361B] underline"
                      >
                        سجّل دخولك
                      </Link>{" "}
                      لإضافة تعليق
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </main>

        {/* LEFT SIDEBAR (3 cols) */}
        <aside className="hidden space-y-4 lg:block">
          <div className="sticky top-22 space-y-4">
            <div className="rounded-xl border border-[#E2DDD2] bg-white p-4 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-[#5C6454]">
                مهندسون متصلون الآن
              </h2>
              <div className="space-y-2.5">
                {ONLINE_EXPERTS.map((ex) => (
                  <Link
                    key={ex.name}
                    href={`/messages?to=${encodeURIComponent(ex.name)}`}
                    className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-[#F4F0E8]"
                  >
                    <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#EAE5DA] text-xs font-bold text-[#25361B]">
                      {ex.name.charAt(3)}
                      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1D221A]">
                        {ex.name}
                      </p>
                      <p className="text-[11px] text-[#5C6454]">
                        {ex.specialty}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2DDD2] bg-[#1B2813] p-5 text-[#F4F0E8] shadow-xs">
              <p className="text-xs font-bold text-[#E69D36]">
                استشارة فورية بالصور
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#D8D1C2]">
                عندك إصابة في محصولك؟ ارفع صورة الورقة واحصل على التشخيص والعلاج
                فوراً.
              </p>
              <Link
                href="/expert"
                className="mt-4 block w-full rounded-lg bg-[#E69D36] py-2 text-center text-xs font-extrabold text-[#1D221A] hover:bg-[#d68d28]"
              >
                اسأل الخبير الآن
              </Link>
            </div>
          </div>
        </aside>
      </div>
      {/* Facebook-Style Share Modal */}
      {shareModalPost && (
        <div
          onClick={() => setShareModalPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitShare}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="relative flex items-center justify-center border-b border-gray-200 py-3.5">
              <h3 className="text-base font-extrabold text-[#1D221A]">
                مشاركة
              </h3>
              <button
                type="button"
                onClick={() => setShareModalPost(null)}
                className="absolute left-3 rounded-full bg-[#F6F4EE] p-1.5 text-[#5C6454] hover:bg-[#EAE5DA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4">
              {/* User Info + Audience */}
              <div className="flex items-center gap-3">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25361B] text-sm font-bold text-white">
                    {(currentUser?.name || "م").charAt(0)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-extrabold text-[#1D221A]">
                    {currentUser?.name || "زائر"}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="rounded-md bg-[#F6F4EE] px-2 py-0.5 text-[11px] font-bold text-[#1D221A]">
                      الموجز
                    </span>
                    <select
                      value={shareTarget}
                      onChange={(e) => setShareTarget(e.target.value)}
                      className="rounded-md bg-[#F6F4EE] px-2 py-0.5 text-[11px] font-bold text-[#1D221A] focus:outline-none"
                    >
                      <option value="صفحتي الشخصية">العامة</option>
                      <option value="القمح">مجموعة القمح</option>
                      <option value="الطماطم">مجموعة الطماطم</option>
                      <option value="البطاطس">مجموعة البطاطس</option>
                      <option value="الموالح">مجموعة الموالح</option>
                    </select>
                  </div>
                </div>
              </div>

              <textarea
                rows={3}
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                placeholder="قل شيئاً عن هذا..."
                className="mt-3 w-full resize-none bg-transparent text-sm text-[#1D221A] placeholder:text-[#8A9183] focus:outline-none"
              />

              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={sharing}
                  className="rounded-lg bg-[#25361B] px-6 py-2 text-sm font-bold text-[#F4F0E8] hover:bg-[#1B2813] disabled:opacity-50"
                >
                  {sharing ? "جاري المشاركة..." : "مشاركة الآن"}
                </button>
              </div>
            </div>

            {/* Bottom "مشاركة على" Circular Icons Row */}
            <div className="border-t border-gray-200 px-4 py-4">
              <p className="mb-3 text-xs font-extrabold text-[#1D221A]">
                مشاركة على
              </p>
              <div className="grid grid-cols-4 gap-2 text-center">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${shareModalPost.content}\n${window.location.href}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F4EE] text-[#25361B] hover:bg-[#EAE5DA]">
                    <Phone className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#1D221A]">
                    واتساب
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setCopiedId(shareModalPost.id);
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F4EE] text-[#1D221A] hover:bg-[#EAE5DA]">
                    <Link2 className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#1D221A]">
                    {copiedId === shareModalPost.id ? "تم النسخ" : "نسخ الرابط"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareTarget("القمح")}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F4EE] text-[#1D221A] hover:bg-[#EAE5DA]">
                    <Users className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#1D221A]">
                    مجموعة
                  </span>
                </button>

                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    shareModalPost.content
                  )}&url=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F6F4EE] text-sm font-extrabold text-[#1D221A] hover:bg-[#EAE5DA]">
                    X
                  </span>
                  <span className="text-[11px] font-semibold text-[#1D221A]">
                    X
                  </span>
                </a>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Lightbox Image Viewer */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute left-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxImg}
            alt="عرض الصورة"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
