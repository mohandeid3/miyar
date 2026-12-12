"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  ArrowRight,
  Globe,
  ThumbsUp,
  MessageCircle,
  Sprout,
  UserPlus,
  UserCheck,
  MapPin,
  LayoutGrid,
  List,
} from "lucide-react";
import type { CommunityPost } from "@/lib/db";

interface PublicUser {
  name: string;
  role: string;
  governorate?: string;
  bio?: string;
  avatar?: string;
  cover?: string;
  followers?: string[];
  following?: string[];
}

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4EE]" />}>
      <PublicProfileContent />
    </Suspense>
  );
}

function PublicProfileContent() {
  const params = useParams<{ name: string }>();
  const decodedName = decodeURIComponent(params.name || "");
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [currentUserName, setCurrentUserName] = useState<string>("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [postView, setPostView] = useState<"list" | "grid">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let myName = "";
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) {
        myName = JSON.parse(saved).name || "";
        setCurrentUserName(myName);
      }
    } catch {
      // ignore
    }

    Promise.all([
      fetch(`/api/users?name=${encodeURIComponent(decodedName)}`).then((r) =>
        r.json()
      ),
      fetch("/api/community").then((r) => r.json()),
    ])
      .then(([userRes, allPosts]: [{ user: PublicUser | null }, CommunityPost[]]) => {
        const userPosts = allPosts.filter(
          (p) => p.author.trim() === decodedName.trim()
        );
        setPosts(userPosts);
        if (userRes.user) {
          setProfile(userRes.user);
          const fList = userRes.user.followers || [];
          setFollowersCount(fList.length);
          setIsFollowing(Boolean(myName && fList.includes(myName)));
        }
      })
      .finally(() => setLoading(false));
  }, [decodedName]);

  async function handleToggleFollow() {
    if (!currentUserName) {
      alert("يرجى تسجيل الدخول أولاً لمتابعة الأعضاء");
      return;
    }
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggleFollow",
        targetName: decodedName,
        followerName: currentUserName,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsFollowing(data.isFollowing);
      setFollowersCount((c) => (data.isFollowing ? c + 1 : Math.max(0, c - 1)));
    }
  }

  const avatar = profile?.avatar || posts[0]?.authorAvatar;
  const cover = profile?.cover || "/brand/hero-farm.jpg";
  const role = profile?.role || posts[0]?.role || "عضو في مجتمع معيار";

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 pb-16">
        <div className="overflow-hidden border-x border-b border-[#E5E0D5] bg-white shadow-xs sm:rounded-b-2xl">
          <div className="relative h-52 w-full bg-[#25361B] sm:h-64">
            <img
              src={cover}
              alt="غلاف"
              className="h-full w-full object-cover opacity-85"
            />
          </div>
          <div className="px-6 pb-6 sm:px-10">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-end gap-4">
                <div className="relative z-10 -mt-16 h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#F0ECE2] shadow-md">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={decodedName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-extrabold text-[#25361B]">
                      {decodedName.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="pb-1">
                  <h1 className="text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                    {decodedName}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5B6356]">
                    <span className="inline-flex items-center gap-1">
                      <Sprout className="h-4 w-4 text-[#25361B]" />
                      {role}
                    </span>
                    {profile?.governorate && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-[#25361B]" />
                        {profile.governorate}
                      </span>
                    )}
                    <span className="font-bold text-[#181D16]">
                      {followersCount} متابع
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {currentUserName !== decodedName && (
                  <button
                    onClick={handleToggleFollow}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold transition ${
                      isFollowing
                        ? "border border-[#25361B] bg-[#F0ECE2] text-[#25361B]"
                        : "bg-[#25361B] text-[#F6F4EE] hover:bg-[#1B2813]"
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>متابَع ✓</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>متابعة</span>
                      </>
                    )}
                  </button>
                )}

                {currentUserName !== decodedName && (
                  <Link
                    href={`/messages?to=${encodeURIComponent(decodedName)}`}
                    className="ui-btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25361B]" />
                    <span>مراسلة</span>
                  </Link>
                )}

                <Link
                  href="/community"
                  className="ui-btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>العودة للمجتمع</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 px-4 sm:px-0 lg:grid-cols-12">
          {/* Right Sidebar: About & Photos (4 cols) */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl bg-white p-5 shadow-xs">
              <h2 className="border-b border-gray-100 pb-3 text-base font-extrabold text-[#1D221A]">
                نبذة
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C6454]">
                {profile?.bio || `عضو نشط في مجتمع معيار الزراعي (${role}).`}
              </p>
              <div className="mt-4 space-y-2.5 text-xs font-semibold text-[#1D221A]">
                <p className="flex items-center gap-2">
                  <Sprout className="h-4 w-4 text-[#25361B]" />
                  <span>الصفة: {role}</span>
                </p>
                {profile?.governorate && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#25361B]" />
                    <span>المحافظة: {profile.governorate}</span>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#25361B]" />
                  <span>المتابعون: {followersCount}</span>
                </p>
              </div>
            </div>

            {posts.some((p) => p.image || (p.images && p.images.length > 0)) && (
              <div className="rounded-2xl bg-white p-5 shadow-xs">
                <h2 className="mb-3 border-b border-gray-100 pb-2 text-base font-extrabold text-[#1D221A]">
                  الصور
                </h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {posts
                    .flatMap((p) =>
                      p.images && p.images.length > 0
                        ? p.images
                        : p.image
                        ? [p.image]
                        : []
                    )
                    .slice(0, 6)
                    .map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="صورة"
                        className="aspect-square w-full rounded-lg object-cover"
                      />
                    ))}
                </div>
              </div>
            )}
          </aside>

          {/* Left Column: Posts Feed (8 cols) */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl bg-white px-5 py-3 shadow-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <h2 className="text-lg font-extrabold text-[#1D221A]">
                  منشورات {decodedName}
                </h2>
                <span className="text-xs font-bold text-[#5C6454]">
                  {posts.length} منشور
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPostView("list")}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
                    postView === "list"
                      ? "bg-[#EAE5DA] text-[#25361B]"
                      : "text-[#5C6454] hover:bg-[#F6F4EE]"
                  }`}
                >
                  <List className="h-4 w-4" />
                  <span>طريقة عرض القائمة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPostView("grid")}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
                    postView === "grid"
                      ? "bg-[#EAE5DA] text-[#25361B]"
                      : "text-[#5C6454] hover:bg-[#F6F4EE]"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>طريقة عرض الشبكة</span>
                </button>
              </div>
            </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#5C6454]">
              جاري التحميل...
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#5C6454]">
              لا توجد منشورات لهذا العضو بعد.
            </div>
          ) : (
            <div
              className={
                postView === "grid" ? "grid gap-4 sm:grid-cols-2" : "space-y-4"
              }
            >
            {posts.map((p) => (
              <article key={p.id} className="rounded-2xl bg-white shadow-xs">
                <div className="flex items-center justify-between p-4 pb-2">
                  <div className="flex items-center gap-3">
                    {p.authorAvatar ? (
                      <img
                        src={p.authorAvatar}
                        alt={p.author}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25361B] text-sm font-bold text-white">
                        {p.author.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-[#050505]">
                        {p.author}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-[#65676B]">
                        <span>{p.createdAt}</span>
                        <span>•</span>
                        <Globe className="h-3 w-3" />
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E7F3FF] px-3 py-1 text-xs font-bold text-[#25361B]">
                    {p.crop}
                  </span>
                </div>

                <p className="whitespace-pre-line px-4 py-2 text-sm leading-relaxed text-[#050505]">
                  {p.content}
                </p>

                {p.image && (
                  <div className="mt-2 bg-black/5">
                    <img
                      src={p.image}
                      alt="صورة المنشور"
                      className="max-h-[460px] w-full object-contain"
                    />
                  </div>
                )}

                <div className="mx-4 flex items-center justify-between border-t border-gray-100 py-3 text-xs font-bold text-[#65676B]">
                  <span className="inline-flex items-center gap-1.5">
                    <ThumbsUp className="h-4 w-4 text-[#25361B]" />
                    {p.likes || 0} إعجاب
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageCircle className="h-4 w-4" />
                    {p.replies.length} تعليق
                  </span>
                </div>
              </article>
            ))}
            </div>
          )}
          </div>
        </div>
      </main>
    </div>
  );
}
