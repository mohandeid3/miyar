"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { AdminCrm } from "@/components/AdminCrm";
import { AdminAnalytics } from "@/components/AdminAnalytics";
import {
  Package,
  ClipboardList,
  Plus,
  Trash2,
  TrendingUp,
  Lock,
  LogOut,
  Users,
  Search,
  Download,
  Save,
  LayoutDashboard,
  UserCheck,
  Phone,
  BarChart3,
} from "lucide-react";
import type { Product, Order, CommunityPost } from "@/lib/db";

const STATUSES: Order["status"][] = [
  "جديد",
  "قيد التجهيز",
  "تم الشحن",
  "مكتمل",
];

type Tab =
  | "overview"
  | "analytics"
  | "orders"
  | "customers"
  | "products"
  | "community";

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);

  // Filters
  const [orderFilter, setOrderFilter] = useState<string>("الكل");
  const [orderSearch, setOrderSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  // New product form
  const [name, setName] = useState("");
  const [category, setCategory] = useState("أسمدة ومغذيات");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [description, setDescription] = useState("");

  async function checkAuth() {
    const res = await fetch("/api/admin-auth");
    const data = await res.json();
    setAuthed(Boolean(data.authenticated));
    if (data.authenticated) loadData();
  }

  async function loadData() {
    const [pRes, oRes, cRes] = await Promise.all([
      fetch("/api/products"),
      fetch("/api/orders"),
      fetch("/api/community"),
    ]);
    setProducts(await pRes.json());
    setOrders(await oRes.json());
    setPosts(await cRes.json());
  }

  useEffect(() => {
    checkAuth();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
      setPassword("");
      loadData();
    } else {
      setAuthError("كلمة المرور غير صحيحة");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setAuthed(false);
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !price) return;
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        price: Number(price),
        unit,
        description,
      }),
    });
    setName("");
    setPrice("");
    setUnit("");
    setDescription("");
    loadData();
  }

  async function handleSaveEdit(id: number) {
    await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        price: Number(editPrice),
        stock: Number(editStock),
      }),
    });
    setEditingId(null);
    loadData();
  }

  async function handleDeleteProduct(id: number) {
    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    loadData();
  }

  async function handleStatusChange(id: number, status: Order["status"]) {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadData();
  }

  async function handleDeletePost(id: number) {
    await fetch(`/api/community?id=${id}`, { method: "DELETE" });
    loadData();
  }

  function exportOrdersCsv() {
    const header = "رقم الطلب,العميل,الموبايل,المحافظة,العنوان,الإجمالي,الحالة,التاريخ\n";
    const rows = orders
      .map(
        (o) =>
          `${o.id},"${o.customerName}","${o.phone}","${o.governorate}","${o.address}",${o.total},"${o.status}","${o.createdAt}"`
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "maasara-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = orderFilter === "الكل" || o.status === orderFilter;
      const q = orderSearch.trim();
      const matchSearch =
        !q ||
        String(o.id).includes(q) ||
        o.customerName.includes(q) ||
        o.phone.includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, orderFilter, orderSearch]);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        governorate: string;
        address: string;
        ordersCount: number;
        totalSpent: number;
        lastOrderDate: string;
      }
    >();
    for (const o of orders) {
      const key = o.phone.trim() || o.customerName;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += o.total;
      } else {
        map.set(key, {
          name: o.customerName,
          phone: o.phone,
          governorate: o.governorate,
          address: o.address,
          ordersCount: 1,
          totalSpent: o.total,
          lastOrderDate: o.createdAt,
        });
      }
    }
    const q = customerSearch.trim();
    return Array.from(map.values()).filter(
      (c) =>
        !q ||
        c.name.includes(q) ||
        c.phone.includes(q) ||
        c.governorate.includes(q)
    );
  }, [orders, customerSearch]);

  function exportCustomersCsv() {
    const header = "الاسم,الموبايل,المحافظة,العنوان,عدد الطلبات,إجمالي الإنفاق\n";
    const rows = customers
      .map(
        (c) =>
          `"${c.name}","${c.phone}","${c.governorate}","${c.address}",${c.ordersCount},${c.totalSpent}`
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "maasara-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        p.category.includes(q)
    );
  }, [products, productSearch]);

  if (authed === null) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
        <Navbar />
        <div className="flex flex-1 items-center justify-center text-sm text-[#5B6356]">
          جاري التحقق...
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#25361B] text-[#F6F4EE]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#181D16]">
              دخول لوحة تحكم الإدارة
            </h1>
            <p className="mt-1 text-xs text-[#5B6356]">
              أدخل كلمة مرور الإدارة للمتابعة (الافتراضية: maasara2026)
            </p>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور"
              className="mt-5 w-full rounded-lg border border-[#C9C2B2] px-3.5 py-2.5 text-sm focus:border-[#25361B] focus:outline-none"
            />
            {authError && (
              <p className="mt-2 text-xs font-semibold text-red-600">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 w-full rounded-lg bg-[#25361B] py-2.5 text-sm font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
            >
              تسجيل الدخول
            </button>
          </form>
        </main>
      </div>
    );
  }

  const categoryMap: Record<string, number> = {};
  for (const p of products) {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
  }
  const categoryBreakdown = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const newOrdersCount = orders.filter((o) => o.status === "جديد").length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Full-Height Dark Olive Executive Sidebar */}
        <aside className="flex w-full shrink-0 flex-col justify-between border-l border-[#25361B] bg-[#1B2413] p-5 text-[#F6F4EE] lg:min-h-[calc(100vh-72px)] lg:w-72">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <img
                  src="/brand/maasara-lockup-horizontal-cream.svg"
                  alt="معيار"
                  className="h-8 w-auto"
                />
                <p className="mt-2 text-[11px] font-medium text-[#C9C2B2]">
                  لوحة التحكم والتحليلات الشاملة
                </p>
              </div>
            </div>

            <nav className="mt-5 space-y-1.5">
              <button
                onClick={() => setTab("overview")}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  tab === "overview"
                    ? "bg-[#E69D36] text-[#181D16]"
                    : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>نظرة عامة</span>
              </button>

              <button
                onClick={() => setTab("analytics")}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  tab === "analytics"
                    ? "bg-[#E69D36] text-[#181D16]"
                    : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span>التحليلات والزوار</span>
              </button>

            <button
              onClick={() => setTab("orders")}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                tab === "orders"
                  ? "bg-[#E69D36] text-[#181D16]"
                  : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <ClipboardList className="h-4 w-4" />
                <span>الطلبات</span>
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${
                  tab === "orders"
                    ? "bg-[#181D16] text-[#F6F4EE]"
                    : "bg-white/15 text-white"
                }`}
              >
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => setTab("customers")}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                tab === "customers"
                  ? "bg-[#E69D36] text-[#181D16]"
                  : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <UserCheck className="h-4 w-4" />
                <span>إدارة العملاء (CRM)</span>
              </span>
              <span className="text-xs opacity-80">{customers.length}</span>
            </button>

            <button
              onClick={() => setTab("products")}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                tab === "products"
                  ? "bg-[#E69D36] text-[#181D16]"
                  : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Package className="h-4 w-4" />
                <span>المنتجات والمخزون</span>
              </span>
              <span className="text-xs opacity-80">{products.length}</span>
            </button>

            <button
              onClick={() => setTab("community")}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                tab === "community"
                  ? "bg-[#E69D36] text-[#181D16]"
                  : "text-[#D8D1C2] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Users className="h-4 w-4" />
                <span>إدارة المجتمع</span>
              </span>
              <span className="text-xs opacity-80">{posts.length}</span>
            </button>

            <div className="my-3 border-t border-white/10 pt-3">
              <p className="mb-2 px-3 text-[11px] font-bold text-[#A3A89E]">
                الأقسام والتطورات الجديدة
              </p>
              <Link
                href="/admin/moderation"
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#F6F4EE] transition hover:bg-white/10"
              >
                <span>البلاغات والمراجعة</span>
                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] text-rose-300">
                  أمان
                </span>
              </Link>
              <Link
                href="/reels"
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#D8D1C2] transition hover:bg-white/10 hover:text-white"
              >
                <span>إدارة الريلز</span>
              </Link>
              <Link
                href="/crops/%D8%A7%D9%84%D9%82%D9%85%D8%AD"
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#D8D1C2] transition hover:bg-white/10 hover:text-white"
              >
                <span>مراكز المحاصيل</span>
              </Link>
              <Link
                href="/search"
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#D8D1C2] transition hover:bg-white/10 hover:text-white"
              >
                <span>البحث الشامل</span>
              </Link>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#D8D1C2] transition hover:bg-white/10 hover:text-white"
              >
                <span>فحص السيو (Sitemap)</span>
              </a>
            </div>
          </nav>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-4 w-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </aside>

        {/* Full-Width Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          {/* Top Action Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#181D16]">
                {tab === "overview" && "نظرة عامة على الأداء"}
                {tab === "analytics" && "التحليلات والزوار المباشرة"}
                {tab === "orders" && "إدارة الطلبات والشحن"}
                {tab === "customers" && "نظام إدارة العملاء (CRM)"}
                {tab === "products" && "المنتجات والمخزون"}
                {tab === "community" && "إدارة منشورات المجتمع"}
              </h2>
              <p className="text-xs text-[#5B6356]">
                كل البيانات محدّثة لحظياً من متجر معيار
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => loadData()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-bold text-[#181D16] hover:bg-[#F6F4EE]"
              >
                <span>تحديث البيانات</span>
              </button>
              <button
                onClick={() => setTab("products")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25361B] px-4 py-2 text-xs font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
              >
                <Plus className="h-4 w-4" />
                <span>منتج جديد</span>
              </button>
              <button
                onClick={() => setTab("customers")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E69D36] px-4 py-2 text-xs font-extrabold text-[#181D16] hover:bg-[#d68d28]"
              >
                <UserCheck className="h-4 w-4" />
                <span>العملاء (CRM)</span>
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-[#E5E0D5] border-r-4 border-r-[#25361B] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#5B6356]">إجمالي المبيعات</p>
                <TrendingUp className="h-4 w-4 text-[#25361B]" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#25361B]">
                {totalRevenue} ج.م
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D5] border-r-4 border-r-[#E69D36] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#5B6356]">طلبات جديدة</p>
                <ClipboardList className="h-4 w-4 text-[#E69D36]" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#E69D36]">
                {newOrdersCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D5] border-r-4 border-r-[#25361B] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#5B6356]">
                  المنتجات المتاحة
                </p>
                <Package className="h-4 w-4 text-[#25361B]" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#181D16]">
                {products.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D5] border-r-4 border-r-[#5B6356] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#5B6356]">
                  منشورات المجتمع
                </p>
                <Users className="h-4 w-4 text-[#5B6356]" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#181D16]">
                {posts.length}
              </p>
            </div>
          </div>

          {/* TAB: OVERVIEW */}
          {tab === "overview" && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xs xl:col-span-7">
                <div className="mb-4 flex items-center justify-between border-b border-[#E5E0D5] pb-3">
                  <h3 className="text-base font-extrabold text-[#181D16]">
                    أحدث الطلبات الواردة
                  </h3>
                  <button
                    onClick={() => setTab("orders")}
                    className="text-xs font-bold text-[#25361B] underline"
                  >
                    إدارة كل الطلبات ←
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#5B6356]">
                    لا توجد طلبات حتى الآن.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 6).map((o) => (
                      <div
                        key={o.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-4"
                      >
                        <div>
                          <span className="font-extrabold text-[#25361B]">
                            #{o.id}
                          </span>{" "}
                          — <span className="font-bold">{o.customerName}</span>
                          <p className="text-xs text-[#5B6356]">
                            {o.phone} • {o.governorate}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[#181D16]">
                            {o.total} ج.م
                          </span>
                          <span className="rounded-md bg-[#EAE5DA] px-2.5 py-1 text-xs font-bold text-[#25361B]">
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Category Inventory Chart */}
              <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-xs xl:col-span-5">
                <h3 className="mb-4 border-b border-[#E5E0D5] pb-3 text-base font-extrabold text-[#181D16]">
                  توزيع المخزون حسب القسم
                </h3>
                <div className="space-y-4">
                  {categoryBreakdown.map(([cat, count]) => {
                    const pct = Math.round(
                      (count / Math.max(1, products.length)) * 100
                    );
                    return (
                      <div key={cat}>
                        <div className="mb-1 flex justify-between text-xs font-bold">
                          <span className="text-[#181D16]">{cat}</span>
                          <span className="text-[#25361B]">{count} منتج</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                          <div
                            className="h-full rounded-full bg-[#25361B]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: ANALYTICS */}
          {tab === "analytics" && <AdminAnalytics />}

          {/* TAB: ORDERS */}
          {tab === "orders" && (
            <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute right-3 top-2.5 h-4 w-4 text-[#8A9183]" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="بحث برقم الطلب أو الموبايل..."
                      className="rounded-lg border border-[#C9C2B2] py-2 pr-9 pl-3 text-xs focus:border-[#25361B] focus:outline-none"
                    />
                  </div>
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    className="rounded-lg border border-[#C9C2B2] px-3 py-2 text-xs font-bold"
                  >
                    <option value="الكل">كل الحالات</option>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={exportOrdersCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#25361B] px-4 py-2 text-xs font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
                >
                  <Download className="h-4 w-4" />
                  <span>تصدير Excel (CSV)</span>
                </button>
              </div>

              <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#5B6356]">
                    لا توجد طلبات مطابقة.
                  </p>
                ) : (
                  filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-[#E5E0D5] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D5] pb-3">
                        <div>
                          <span className="text-sm font-extrabold text-[#25361B]">
                            طلب #{order.id}
                          </span>
                          <span className="mx-2 text-xs text-[#5B6356]">•</span>
                          <span className="text-sm font-bold text-[#181D16]">
                            {order.customerName}
                          </span>
                          <p className="mt-1 text-xs text-[#5B6356]">
                            {order.phone} — {order.governorate} ({order.address}
                            ) • {order.createdAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-extrabold text-[#181D16]">
                            {order.total} ج.م
                          </span>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(
                                order.id,
                                e.target.value as Order["status"]
                              )
                            }
                            className="rounded-lg border border-[#C9C2B2] bg-[#F6F4EE] px-3 py-1.5 text-xs font-bold"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {order.items.map((item, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-[#F6F4EE] px-2.5 py-1 text-xs text-[#181D16]"
                          >
                            {item.name} × {item.qty} ({item.price} ج.م)
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: CUSTOMERS (CRM) */}
          {tab === "customers" && <AdminCrm orders={orders} />}

          {/* TAB: PRODUCTS */}
          {tab === "products" && (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* Add Product Form */}
              <form
                onSubmit={handleAddProduct}
                className="h-fit space-y-3 rounded-2xl border border-[#E5E0D5] bg-white p-5 xl:col-span-4"
              >
                <h2 className="text-base font-extrabold text-[#181D16]">
                  إضافة منتج جديد
                </h2>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اسم المنتج"
                  className="w-full rounded-lg border border-[#C9C2B2] px-3 py-2 text-sm"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#C9C2B2] px-3 py-2 text-sm"
                >
                  <option value="أسمدة ومغذيات">أسمدة ومغذيات</option>
                  <option value="بذور خضروات">بذور خضروات</option>
                  <option value="مبيدات ومكافحة آفات">مبيدات ومكافحة آفات</option>
                  <option value="أدوات ورشاشات ومعدات">
                    أدوات ورشاشات ومعدات
                  </option>
                  <option value="أنظمة ري">أنظمة ري</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="السعر (ج.م)"
                    className="w-full rounded-lg border border-[#C9C2B2] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="الوحدة"
                    className="w-full rounded-lg border border-[#C9C2B2] px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف مختصر للمنتج"
                  rows={3}
                  className="w-full rounded-lg border border-[#C9C2B2] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25361B] py-2.5 text-sm font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة للمتجر</span>
                </button>
              </form>

              {/* Products List with Inline Edit */}
              <div className="rounded-2xl border border-[#E5E0D5] bg-white p-5 xl:col-span-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-base font-extrabold text-[#181D16]">
                    المنتجات ({filteredProducts.length})
                  </h2>
                  <div className="relative w-64">
                    <Search className="absolute right-3 top-2.5 h-4 w-4 text-[#8A9183]" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => {
                        setProductSearch(e.target.value);
                        setProductPage(1);
                      }}
                      placeholder="ابحث بالاسم أو الكود..."
                      className="w-full rounded-lg border border-[#C9C2B2] py-2 pr-9 pl-3 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  {filteredProducts
                    .slice((productPage - 1) * 50, productPage * 50)
                    .map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="rounded bg-[#EAE5DA] px-2 py-0.5 text-[10px] font-bold text-[#25361B]">
                          {p.sku || p.category}
                        </span>
                        <h3 className="mt-1 truncate text-sm font-bold text-[#181D16]">
                          {p.name}
                        </h3>
                        {editingId === p.id ? (
                          <div className="mt-2 flex items-center gap-2">
                            <input
                              type="number"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="w-24 rounded border border-[#C9C2B2] px-2 py-1 text-xs"
                              placeholder="السعر"
                            />
                            <input
                              type="number"
                              value={editStock}
                              onChange={(e) => setEditStock(e.target.value)}
                              className="w-20 rounded border border-[#C9C2B2] px-2 py-1 text-xs"
                              placeholder="المخزون"
                            />
                            <button
                              onClick={() => handleSaveEdit(p.id)}
                              className="inline-flex items-center gap-1 rounded bg-[#25361B] px-2.5 py-1 text-xs font-bold text-white"
                            >
                              <Save className="h-3 w-3" /> حفظ
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-[#5B6356]">
                            {p.price} ج.م • المخزون: {p.stock} • {p.unit}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {editingId !== p.id && (
                          <button
                            onClick={() => {
                              setEditingId(p.id);
                              setEditPrice(String(p.price));
                              setEditStock(String(p.stock));
                            }}
                            className="rounded-lg border border-[#C9C2B2] px-3 py-1.5 text-xs font-bold text-[#181D16] hover:bg-[#F6F4EE]"
                          >
                            تعديل السعر
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination for all 400 products */}
                {filteredProducts.length > 50 && (
                  <div className="mt-5 flex items-center justify-between border-t border-[#E5E0D5] pt-4 text-xs font-bold">
                    <button
                      disabled={productPage === 1}
                      onClick={() => setProductPage((p) => p - 1)}
                      className="rounded-lg border border-[#C9C2B2] px-4 py-2 disabled:opacity-40"
                    >
                      السابق
                    </button>
                    <span className="text-[#5B6356]">
                      صفحة {productPage} من{" "}
                      {Math.ceil(filteredProducts.length / 50)} (إجمالي{" "}
                      {filteredProducts.length} منتج)
                    </span>
                    <button
                      disabled={
                        productPage >= Math.ceil(filteredProducts.length / 50)
                      }
                      onClick={() => setProductPage((p) => p + 1)}
                      className="rounded-lg border border-[#C9C2B2] px-4 py-2 disabled:opacity-40"
                    >
                      التالي
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: COMMUNITY */}
          {tab === "community" && (
            <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
              <h2 className="mb-4 text-lg font-extrabold text-[#181D16]">
                إدارة منشورات المجتمع ({posts.length})
              </h2>
              <div className="space-y-3">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-[#E5E0D5] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#EAE5DA] px-2 py-0.5 text-[11px] font-bold text-[#25361B]">
                          {post.crop}
                        </span>
                        {post.reported && (
                          <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                            تم الإبلاغ عنه
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-bold text-[#181D16]">
                        {post.title || post.content.slice(0, 60)}
                      </h3>
                      <p className="mt-1 text-xs text-[#5B6356]">
                        بواسطة: {post.author} • {post.replies.length} ردود
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
