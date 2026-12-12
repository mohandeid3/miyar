"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { VideoEditorModal } from "@/components/VideoEditorModal";
import {
  Camera,
  LogOut,
  MapPin,
  Sprout,
  Pencil,
  Save,
  Phone,
  ShoppingBag,
  Users,
  Heart,
  FileText,
  Package,
  Image as ImageIcon,
  ThumbsUp,
  MessageCircle,
  Globe,
  Trash2,
  X,
  LayoutGrid,
  List,
  Film,
} from "lucide-react";
import type { Order, CommunityPost, Product } from "@/lib/db";
import { EGYPT_GOVERNORATES } from "@/lib/governorates";

interface UserProfile {
  id: number;
  name: string;
  phone: string;
  governorate: string;
  role: string;
  avatar?: string;
  cover?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
}

type ProfileTab = "orders" | "posts" | "wishlist" | "settings";

export default function LoginPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileTab>("posts");
  const [postView, setPostView] = useState<"list" | "grid">("list");
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [myPosts, setMyPosts] = useState<CommunityPost[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [savedMsg, setSavedMsg] = useState(false);

  // Profile Timeline Composer
  const [postContent, setPostContent] = useState("");
  const [postCrop, setPostCrop] = useState("عام");
  const [postImage, setPostImage] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const postImgRef = useRef<HTMLInputElement>(null);
  const reelVideoRef = useRef<HTMLInputElement>(null);
  const [editingVideoSrc, setEditingVideoSrc] = useState<string | null>(null);

  // Auth / Edit fields
  const [mode, setMode] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [role, setRole] = useState("مزارع");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [cover, setCover] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) {
        const parsed: UserProfile = JSON.parse(saved);
        setUser(parsed);
        setName(parsed.name);
        setGovernorate(parsed.governorate);
        setRole(parsed.role);
        setBio(parsed.bio || "");
        setAvatar(parsed.avatar || null);

        // Load fresh profile (for followers), orders, posts, and wishlist in parallel
        Promise.all([
          fetch(`/api/users?name=${encodeURIComponent(parsed.name)}`).then((r) =>
            r.json()
          ),
          fetch("/api/orders").then((r) => r.json()),
          fetch("/api/community").then((r) => r.json()),
          fetch("/api/products").then((r) => r.json()),
        ])
          .then(
            ([userRes, allOrders, allPosts, allProducts]: [
              { user: UserProfile | null },
              Order[],
              CommunityPost[],
              Product[]
            ]) => {
              if (userRes.user) {
                setUser(userRes.user);
                localStorage.setItem("maasara_user", JSON.stringify(userRes.user));
              }
              setMyOrders(
                allOrders.filter((o) => o.phone.trim() === parsed.phone.trim())
              );
              setMyPosts(
                allPosts.filter((p) => p.author.trim() === parsed.name.trim())
              );
              const wishIds: number[] = JSON.parse(
                localStorage.getItem("maasara_wishlist") || "[]"
              );
              setWishlistProducts(
                allProducts.filter((p) => wishIds.includes(p.id))
              );
            }
          )
          .catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  async function handleCoverSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const formData = new FormData();
    formData.append("file", file);
    const uploadRes = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!uploadRes.ok) return;
    const { url: img } = await uploadRes.json();
    setCover(img);
    fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id, cover: img }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.user) {
          localStorage.setItem("maasara_user", JSON.stringify(data.user));
          setUser(data.user);
          setSavedMsg(true);
        }
      })
      .catch(() => {});
  }

  async function handleAvatarSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const uploadRes = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!uploadRes.ok) return;
    const { url: img } = await uploadRes.json();
    setAvatar(img);
    if (user) {
      fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, avatar: img }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.user) {
            localStorage.setItem("maasara_user", JSON.stringify(data.user));
            setUser(data.user);
            setSavedMsg(true);
          }
        })
        .catch(() => {});
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          name,
          phone,
          password,
          governorate,
          role,
          bio,
          avatar: avatar || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إتمام العملية");
        return;
      }
      localStorage.setItem("maasara_user", JSON.stringify(data.user));
      setUser(data.user);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          name,
          governorate,
          role,
          bio,
          avatar: avatar || user.avatar,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        localStorage.setItem("maasara_user", JSON.stringify(data.user));
        setUser(data.user);
        setSavedMsg(true);
        setProfileTab("orders");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handlePostImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) return;
    const data = await res.json();
    if (file.type.startsWith("video/")) {
      setEditingVideoSrc(data.url);
    } else {
      setPostImage(data.url);
    }
  }

  async function handleCreateProfilePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user || (!postContent.trim() && !postImage)) return;
    setPosting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: user.name,
          authorAvatar: user.avatar,
          role: user.role,
          crop: postCrop,
          title: "",
          content: postContent,
          image: postImage || undefined,
        }),
      });
      if (res.ok) {
        const created: CommunityPost = await res.json();
        setMyPosts((prev) => [created, ...prev]);

        if (
          postImage &&
          (postImage.startsWith("data:video/") ||
            /\.(mp4|webm|mov)(\?|$)/i.test(postImage))
        ) {
          await fetch("/api/reels", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              author: user.name,
              crop: postCrop,
              caption: postContent.trim() || "مقطع فيديو زراعي",
              videoUrl: postImage,
            }),
          });
        }

        setPostContent("");
        setPostImage(null);
      }
    } finally {
      setPosting(false);
    }
  }

  async function handleDeleteMyPost(postId: number) {
    await fetch(`/api/community?id=${postId}`, { method: "DELETE" });
    setMyPosts((prev) => prev.filter((p) => p.id !== postId));
  }

  function handleLogout() {
    localStorage.removeItem("maasara_user");
    setUser(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F0F2F5]">
      <Navbar />

      <main className="flex-1">
        {user ? (
          <div className="mx-auto max-w-[1440px] pb-16">
            {/* Full-Width Cover & Profile Header */}
            <div className="overflow-hidden bg-white shadow-xs sm:rounded-b-2xl">
              <div className="relative h-56 w-full bg-[#243019] sm:h-72">
                <img
                  src={cover || user.cover || "/brand/hero-farm.jpg"}
                  alt="غلاف الحساب"
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                <input
                  ref={coverRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => coverRef.current?.click()}
                  className="absolute left-4 bottom-4 inline-flex items-center gap-1.5 rounded-lg bg-black/60 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-black/80"
                >
                  <Camera className="h-4 w-4" />
                  <span>تغيير صورة الغلاف</span>
                </button>
              </div>

              <div className="px-6 sm:px-10">
                <div className="flex flex-col items-start justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end">
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                    {/* Avatar with Direct Camera Upload Button */}
                    <div className="relative -mt-20 h-36 w-36 shrink-0">
                      <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-[#EAE5DA] shadow-lg">
                        {avatar || user.avatar ? (
                          <img
                            src={avatar || user.avatar}
                            alt={user.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-4xl font-extrabold text-[#2E3D21]">
                            {user.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        title="تغيير الصورة الشخصية"
                        className="absolute left-1 bottom-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#2E3D21] text-white shadow-md transition hover:bg-[#243019]"
                      >
                        <Camera className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="pb-1">
                      <h1 className="text-2xl font-extrabold text-[#1D221A] sm:text-3xl">
                        {user.name}
                      </h1>
                      <p className="mt-0.5 text-xs font-bold text-[#5C6454]">
                        المتابعون {user.followers?.length || 0} • يتابع{" "}
                        {user.following?.length || 0}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#5C6454]">
                        <span className="inline-flex items-center gap-1">
                          <Sprout className="h-4 w-4 text-[#2E3D21]" />
                          {user.role}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-[#2E3D21]" />
                          {user.governorate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Header Actions */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setProfileTab("settings")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E3D21] px-4 py-2.5 text-xs font-bold text-[#F4F0E8] hover:bg-[#243019]"
                    >
                      <Pencil className="h-4 w-4" />
                      <span>تعديل الملف الشخصي</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>

                {/* Facebook-Style Profile Navigation Tabs */}
                <div className="flex gap-1 overflow-x-auto pt-1">
                  <button
                    onClick={() => setProfileTab("orders")}
                    className={`flex items-center gap-2 border-b-3 px-5 py-3.5 text-sm font-bold transition ${
                      profileTab === "orders"
                        ? "border-[#2E3D21] text-[#2E3D21]"
                        : "border-transparent text-[#65676B] hover:bg-[#F0F2F5]"
                    }`}
                  >
                    <Package className="h-4 w-4" />
                    <span>طلباتي ({myOrders.length})</span>
                  </button>
                  <button
                    onClick={() => setProfileTab("posts")}
                    className={`flex items-center gap-2 border-b-3 px-5 py-3.5 text-sm font-bold transition ${
                      profileTab === "posts"
                        ? "border-[#2E3D21] text-[#2E3D21]"
                        : "border-transparent text-[#65676B] hover:bg-[#F0F2F5]"
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                    <span>منشوراتي ({myPosts.length})</span>
                  </button>
                  <button
                    onClick={() => setProfileTab("wishlist")}
                    className={`flex items-center gap-2 border-b-3 px-5 py-3.5 text-sm font-bold transition ${
                      profileTab === "wishlist"
                        ? "border-[#2E3D21] text-[#2E3D21]"
                        : "border-transparent text-[#65676B] hover:bg-[#F0F2F5]"
                    }`}
                  >
                    <Heart className="h-4 w-4" />
                    <span>المفضلة ({wishlistProducts.length})</span>
                  </button>
                  <button
                    onClick={() => setProfileTab("settings")}
                    className={`flex items-center gap-2 border-b-3 px-5 py-3.5 text-sm font-bold transition ${
                      profileTab === "settings"
                        ? "border-[#2E3D21] text-[#2E3D21]"
                        : "border-transparent text-[#65676B] hover:bg-[#F0F2F5]"
                    }`}
                  >
                    <Pencil className="h-4 w-4" />
                    <span>إعدادات الحساب</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 2-Column Body */}
            <div className="mt-6 grid gap-6 px-4 sm:px-0 lg:grid-cols-12">
              {/* Right Sidebar: About & Quick Stats (4 cols) */}
              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-2xl bg-white p-5 shadow-xs">
                  <h2 className="border-b border-gray-100 pb-3 text-base font-extrabold text-[#1D221A]">
                    نبذة عني
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#5C6454]">
                    {user.bio || "عضو في مجتمع ومتجر معيار الزراعي."}
                  </p>
                  <div className="mt-4 space-y-2.5 text-xs font-semibold text-[#1D221A]">
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-[#2E3D21]" />
                      <span>{user.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#2E3D21]" />
                      <span>المحافظة: {user.governorate}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Sprout className="h-4 w-4 text-[#2E3D21]" />
                      <span>الصفة: {user.role}</span>
                    </p>
                  </div>
                </div>

                {/* Followers List Card */}
                <div className="rounded-2xl bg-white p-5 shadow-xs">
                  <h2 className="border-b border-gray-100 pb-3 text-base font-extrabold text-[#1D221A]">
                    المتابعون ({user.followers?.length || 0})
                  </h2>
                  {!user.followers || user.followers.length === 0 ? (
                    <p className="mt-3 text-xs text-[#5C6454]">
                      لا يوجد متابعون بعد.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {user.followers.map((fName) => (
                        <div
                          key={fName}
                          className="flex items-center justify-between rounded-lg bg-[#F4F0E8] px-3 py-2 text-xs"
                        >
                          <Link
                            href={`/profile/${encodeURIComponent(fName)}`}
                            className="font-bold text-[#1D221A] hover:underline"
                          >
                            {fName}
                          </Link>
                          <Link
                            href={`/messages?to=${encodeURIComponent(fName)}`}
                            className="font-bold text-[#2E3D21] hover:underline"
                          >
                            مراسلة
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-2xl bg-white p-5 shadow-xs">
                  <Link
                    href="/community"
                    className="flex items-center gap-2 rounded-xl bg-[#1877F2] px-4 py-3 text-sm font-bold text-white hover:bg-[#166FE5]"
                  >
                    <Users className="h-4 w-4" />
                    <span>ادخل مجتمع معيار</span>
                  </Link>
                  <Link
                    href="/reels"
                    className="flex items-center gap-2 rounded-xl bg-[#E69D36] px-4 py-3 text-sm font-extrabold text-[#1D221A] hover:bg-[#d68d28]"
                  >
                    <span>نشر ومشاهدة الريلز</span>
                  </Link>
                  <Link
                    href="/seller"
                    className="flex items-center gap-2 rounded-xl border border-[#2E3D21] bg-[#F4F0E8] px-4 py-3 text-sm font-bold text-[#2E3D21] hover:bg-[#EAE5DA]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>متجري كبائع (إضافة منتجات)</span>
                  </Link>
                  <Link
                    href="/store"
                    className="flex items-center gap-2 rounded-xl bg-[#2E3D21] px-4 py-3 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>تصفح المتجر (400 منتج)</span>
                  </Link>
                </div>
              </div>

              {/* Left Main Content (8 cols) */}
              <div className="lg:col-span-8">
                {savedMsg && (
                  <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
                    تم حفظ تعديلات حسابك وصورتك بنجاح!
                  </div>
                )}

                {/* Profile Completeness Score */}
                {(() => {
                  const checks = [
                    Boolean(user.name),
                    Boolean(user.avatar),
                    Boolean(user.cover),
                    Boolean(user.governorate),
                    Boolean(user.role),
                    Boolean(user.bio),
                  ];
                  const pct = Math.round(
                    (checks.filter(Boolean).length / checks.length) * 100
                  );
                  if (pct >= 100) return null;
                  return (
                    <div className="mb-4 rounded-2xl border border-[#E2DDD2] bg-white p-4 shadow-xs">
                      <div className="mb-2 flex items-center justify-between text-xs font-extrabold">
                        <span className="text-[#1D221A]">
                          اكتمال الملف المهني ({pct}%)
                        </span>
                        <span className="text-[#5C6454]">
                          أكمل صورتك والنبذة والمحافظة لزيادة الثقة
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#2E3D21] transition-all"
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* TAB: ORDERS */}
                {profileTab === "orders" && (
                  <div className="rounded-2xl bg-white p-6 shadow-xs">
                    <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                      <h2 className="text-lg font-extrabold text-[#1D221A]">
                        طلباتي من متجر معيار ({myOrders.length})
                      </h2>
                      <Link
                        href="/store"
                        className="text-xs font-bold text-[#2E3D21] underline"
                      >
                        طلب جديد ←
                      </Link>
                    </div>
                    {myOrders.length === 0 ? (
                      <p className="py-12 text-center text-sm text-[#5C6454]">
                        لم تقم بأي طلبات بعد — تصفح المتجر واطلب مستلزماتك!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {myOrders.map((o) => (
                          <div
                            key={o.id}
                            className="rounded-xl border border-[#E2DDD2] bg-[#F4F0E8]/40 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <span className="font-extrabold text-[#2E3D21]">
                                  طلب #{o.id}
                                </span>
                                <p className="text-xs text-[#5C6454]">
                                  {o.createdAt} • {o.governorate}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-extrabold text-[#1D221A]">
                                  {o.total} ج.م
                                </span>
                                <span className="rounded-md bg-[#EAE5DA] px-3 py-1 text-xs font-bold text-[#2E3D21]">
                                  {o.status}
                                </span>
                              </div>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {o.items.map((it, i) => (
                                <span
                                  key={i}
                                  className="rounded bg-white px-2.5 py-1 text-xs text-[#1D221A]"
                                >
                                  {it.name} × {it.qty}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: MY POSTS (Facebook-Style Profile Timeline) */}
                {profileTab === "posts" && (
                  <div className="space-y-4">
                    {/* Profile Post Composer */}
                    <form
                      onSubmit={handleCreateProfilePost}
                      className="rounded-2xl bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#2E3D21]">
                          {avatar || user.avatar ? (
                            <img
                              src={avatar || user.avatar}
                              alt={user.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                              {user.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <textarea
                          rows={2}
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          placeholder={`بم تفكر يا ${user.name.split(" ")[0]}؟ انشر على صفحتك الشخصية...`}
                          className="flex-1 resize-none rounded-2xl bg-[#F0F2F5] px-4 py-2.5 text-sm placeholder:text-[#65676B] focus:outline-none"
                        />
                      </div>

                      {postImage && (
                        <div className="relative mt-3 overflow-hidden rounded-xl border border-gray-200 bg-black">
                          {postImage.startsWith("data:video/") ||
                          /\.(mp4|webm|mov)(\?|$)/i.test(postImage) ? (
                            <>
                              <video
                                src={postImage}
                                controls
                                className="max-h-72 w-full object-contain"
                              />
                              <button
                                type="button"
                                onClick={() => setEditingVideoSrc(postImage)}
                                className="absolute right-2 top-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white hover:bg-black"
                              >
                                تعديل وقص الفيديو
                              </button>
                            </>
                          ) : (
                            <img
                              src={postImage}
                              alt="معاينة"
                              className="max-h-72 w-full object-cover"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => setPostImage(null)}
                            className="absolute left-2 top-2 rounded-full bg-black/60 p-1.5 text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      <div className="mt-3 grid grid-cols-3 items-center gap-2 border-t border-gray-200 pt-3">
                        <input
                          ref={postImgRef}
                          type="file"
                          accept="image/*,video/*"
                          onChange={handlePostImage}
                          className="hidden"
                        />
                        <input
                          ref={reelVideoRef}
                          type="file"
                          accept="video/*"
                          onChange={handlePostImage}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => postImgRef.current?.click()}
                          className="inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold text-[#5C6454] hover:bg-[#F0F2F5]"
                        >
                          <ImageIcon className="h-5 w-5 text-emerald-600" />
                          <span>صورة / فيديو</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => reelVideoRef.current?.click()}
                          className="inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold text-[#5C6454] hover:bg-[#F0F2F5]"
                        >
                          <Film className="h-5 w-5 text-rose-500" />
                          <span>مقطع ريلز</span>
                        </button>

                        <button
                          type="submit"
                          disabled={posting || (!postContent.trim() && !postImage)}
                          className="rounded-lg bg-[#2E3D21] py-2 text-sm font-bold text-[#F4F0E8] transition hover:bg-[#243019] disabled:opacity-40"
                        >
                          {posting ? "جاري النشر..." : "نشر"}
                        </button>
                      </div>
                    </form>

                    {/* Posts View Toggle Bar (List vs Grid) */}
                    <div className="rounded-2xl bg-white px-5 py-3 shadow-xs">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                        <h2 className="text-base font-extrabold text-[#1D221A]">
                          المنشورات
                        </h2>
                        <span className="text-xs font-bold text-[#5C6454]">
                          {myPosts.length} منشور
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPostView("list")}
                          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
                            postView === "list"
                              ? "bg-[#EAE5DA] text-[#2E3D21]"
                              : "text-[#5C6454] hover:bg-[#F0F2F5]"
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
                              ? "bg-[#EAE5DA] text-[#2E3D21]"
                              : "text-[#5C6454] hover:bg-[#F0F2F5]"
                          }`}
                        >
                          <LayoutGrid className="h-4 w-4" />
                          <span>طريقة عرض الشبكة</span>
                        </button>
                      </div>
                    </div>

                    {/* User's Timeline Posts */}
                    {myPosts.length === 0 ? (
                      <div className="rounded-2xl bg-white p-12 text-center text-sm text-[#5C6454] shadow-xs">
                        صفحتك الشخصية جاهزة — اكتب أول منشور لك بالأعلى!
                      </div>
                    ) : (
                      <div
                        className={
                          postView === "grid"
                            ? "grid gap-4 sm:grid-cols-2"
                            : "space-y-4"
                        }
                      >
                        {myPosts.map((p) => (
                        <article
                          key={p.id}
                          className="rounded-2xl bg-white shadow-xs"
                        >
                          <div className="flex items-center justify-between p-4 pb-2">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 overflow-hidden rounded-full bg-[#2E3D21]">
                                {avatar || user.avatar ? (
                                  <img
                                    src={avatar || user.avatar}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                                    {user.name.charAt(0)}
                                  </div>
                                )}
                              </div>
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
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-[#E7F3FF] px-3 py-1 text-xs font-bold text-[#1877F2]">
                                {p.crop}
                              </span>
                              <button
                                onClick={() => handleDeleteMyPost(p.id)}
                                title="حذف المنشور"
                                className="rounded-full p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <p className="whitespace-pre-line px-4 py-2 text-sm leading-relaxed text-[#050505]">
                            {p.content}
                          </p>

                          {p.image && (
                            <div className="mt-2 bg-black/5">
                              {p.image.startsWith("data:video/") ||
                              /\.(mp4|webm|mov)(\?|$)/i.test(p.image) ? (
                                <video
                                  src={p.image}
                                  controls
                                  playsInline
                                  className="max-h-[460px] w-full bg-black object-contain"
                                />
                              ) : (
                                <img
                                  src={p.image}
                                  alt="صورة المنشور"
                                  className="max-h-[460px] w-full object-contain"
                                />
                              )}
                            </div>
                          )}

                          <div className="mx-4 flex items-center justify-between border-t border-gray-100 py-3 text-xs font-bold text-[#65676B]">
                            <span className="inline-flex items-center gap-1.5">
                              <ThumbsUp className="h-4 w-4 text-[#1877F2]" />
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
                )}

                {/* TAB: WISHLIST */}
                {profileTab === "wishlist" && (
                  <div className="rounded-2xl bg-white p-6 shadow-xs">
                    <h2 className="mb-4 border-b border-gray-100 pb-3 text-lg font-extrabold text-[#1D221A]">
                      منتجاتي المفضلة ({wishlistProducts.length})
                    </h2>
                    {wishlistProducts.length === 0 ? (
                      <p className="py-12 text-center text-sm text-[#5C6454]">
                        لا توجد منتجات في المفضلة بعد — اضغط على زر القلب في المتجر
                        لحفظ منتجاتك.
                      </p>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                        {wishlistProducts.map((p) => (
                          <Link
                            key={p.id}
                            href={`/store/${p.slug}`}
                            className="overflow-hidden rounded-xl border border-[#E2DDD2] bg-[#F4F0E8]/40 p-3 transition hover:border-[#2E3D21]"
                          >
                            <div className="aspect-[3/4] bg-[#F2EEE5] p-2">
                              <img
                                src={
                                  p.sku
                                    ? `/packets/${p.sku}-front.png`
                                    : `/images/${p.image_filename}`
                                }
                                alt={p.name}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <p className="mt-2 line-clamp-1 text-xs font-bold text-[#1D221A]">
                              {p.name}
                            </p>
                            <p className="mt-1 text-sm font-extrabold text-[#2E3D21]">
                              {p.price} ج.م
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: SETTINGS */}
                {profileTab === "settings" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="space-y-4 rounded-2xl bg-white p-6 shadow-xs"
                  >
                    <h2 className="border-b border-gray-100 pb-3 text-lg font-extrabold text-[#1D221A]">
                      إعدادات وتعديل الحساب
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="الاسم بالكامل"
                        className="rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                      />
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                      >
                        <option value="مزارع">مزارع</option>
                        <option value="مهندس زراعي">مهندس زراعي</option>
                        <option value="تاجر مستلزمات">تاجر مستلزمات</option>
                        <option value="زراعة منزلية">زراعة منزلية</option>
                      </select>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                      >
                        {EGYPT_GOVERNORATES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="نبذة مختصرة عنك أو محصولك"
                        className="rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#2E3D21] px-6 py-2.5 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019]"
                    >
                      <Save className="h-4 w-4" />
                      <span>حفظ التعديلات</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[75vh] items-center justify-center px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#E2DDD2] bg-white p-6 shadow-sm">
              <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-[#F0F2F5] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`rounded-lg py-2 text-sm font-bold transition ${
                    mode === "register"
                      ? "bg-white text-[#2E3D21] shadow-xs"
                      : "text-[#65676B]"
                  }`}
                >
                  إنشاء حساب جديد
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`rounded-lg py-2 text-sm font-bold transition ${
                    mode === "login"
                      ? "bg-white text-[#2E3D21] shadow-xs"
                      : "text-[#65676B]"
                  }`}
                >
                  تسجيل الدخول
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === "register" && (
                  <>
                    <div className="flex flex-col items-center pb-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#2E3D21] bg-[#F4F0E8] text-[#2E3D21] hover:bg-[#EAE5DA]"
                      >
                        {avatar ? (
                          <img
                            src={avatar}
                            alt="الصورة الشخصية"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center">
                            <Camera className="h-6 w-6" />
                            <span className="mt-1 text-[10px] font-bold">
                              صورة شخصية
                            </span>
                          </div>
                        )}
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="الاسم بالكامل *"
                      className="w-full rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                    />
                  </>
                )}

                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="رقم الموبايل *"
                  className="w-full rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="كلمة المرور *"
                  className="w-full rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                />

                {mode === "register" && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="rounded-xl border border-[#C9C2B2] px-3 py-2.5 text-sm"
                      >
                        <option value="مزارع">مزارع</option>
                        <option value="مهندس زراعي">مهندس زراعي</option>
                        <option value="تاجر مستلزمات">تاجر مستلزمات</option>
                        <option value="زراعة منزلية">زراعة منزلية</option>
                      </select>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="rounded-xl border border-[#C9C2B2] px-3 py-2.5 text-sm"
                      >
                        {EGYPT_GOVERNORATES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="نبذة مختصرة عنك أو محصولك (اختياري)"
                      className="w-full rounded-xl border border-[#C9C2B2] px-4 py-2.5 text-sm"
                    />
                  </>
                )}

                {error && (
                  <p className="text-xs font-bold text-red-600">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#2E3D21] py-3 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019] disabled:opacity-50"
                >
                  {loading
                    ? "جاري التنفيذ..."
                    : mode === "register"
                    ? "إنشاء الحساب"
                    : "تسجيل الدخول"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {editingVideoSrc && (
        <VideoEditorModal
          videoSrc={editingVideoSrc}
          onClose={() => setEditingVideoSrc(null)}
          onSave={(editedSrc) => {
            setPostImage(editedSrc);
            setEditingVideoSrc(null);
          }}
        />
      )}
    </div>
  );
}
