"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Download,
  Plus,
  Phone,
  Trash2,
  Save,
  Calendar,
  Sprout,
  MapPin,
} from "lucide-react";
import type { Customer, Order } from "@/lib/db";

const STAGES: Customer["stage"][] = [
  "عميل محتمل",
  "تم التواصل",
  "مهتم بعرض",
  "عميل فعلي",
  "عميل VIP",
];

export function AdminCrm({ orders }: { orders: Order[] }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stageFilter, setStageFilter] = useState<string>("الكل");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  // Add form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("الشرقية");
  const [address, setAddress] = useState("");
  const [crop, setCrop] = useState("القمح");
  const [farmArea, setFarmArea] = useState("");
  const [stage, setStage] = useState<Customer["stage"]>("عميل محتمل");
  const [nextFollowUp, setNextFollowUp] = useState("");
  const [notes, setNotes] = useState("");

  // Inline note editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [editFollowUp, setEditFollowUp] = useState("");
  const [editCrop, setEditCrop] = useState("");
  const [editArea, setEditArea] = useState("");

  async function loadCustomers() {
    const res = await fetch("/api/customers");
    setCustomers(await res.json());
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        governorate,
        address,
        crop,
        farmArea,
        stage,
        nextFollowUp,
        notes,
      }),
    });
    setName("");
    setPhone("");
    setAddress("");
    setFarmArea("");
    setNextFollowUp("");
    setNotes("");
    setShowAdd(false);
    loadCustomers();
  }

  async function handleStageChange(id: number, newStage: Customer["stage"]) {
    await fetch("/api/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage: newStage }),
    });
    loadCustomers();
  }

  async function handleSaveDetails(id: number) {
    await fetch("/api/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        notes: editNotes,
        nextFollowUp: editFollowUp,
        crop: editCrop,
        farmArea: editArea,
      }),
    });
    setEditingId(null);
    loadCustomers();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/customers?id=${id}`, { method: "DELETE" });
    loadCustomers();
  }

  const stageCounts = useMemo(() => {
    const map: Record<string, number> = { الكل: customers.length };
    for (const s of STAGES) map[s] = 0;
    for (const c of customers) map[c.stage] = (map[c.stage] || 0) + 1;
    return map;
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim();
    return customers.filter((c) => {
      const matchStage = stageFilter === "الكل" || c.stage === stageFilter;
      const matchSearch =
        !q ||
        c.name.includes(q) ||
        c.phone.includes(q) ||
        c.governorate.includes(q) ||
        c.crop.includes(q);
      return matchStage && matchSearch;
    });
  }, [customers, stageFilter, search]);

  function exportCsv() {
    const header =
      "الاسم,الموبايل,المحافظة,المحصول,المساحة,المرحلة,موعد المتابعة,الملاحظات\n";
    const rows = filtered
      .map(
        (c) =>
          `"${c.name}","${c.phone}","${c.governorate}","${c.crop}","${c.farmArea}","${c.stage}","${c.nextFollowUp}","${c.notes.replace(/"/g, "'")}"`
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "maasara-crm-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Pipeline Stage Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {["الكل", ...STAGES].map((s) => (
          <button
            key={s}
            onClick={() => setStageFilter(s)}
            className={`rounded-xl border p-3 text-right transition ${
              stageFilter === s
                ? "border-[#25361B] bg-[#25361B] text-[#F6F4EE]"
                : "border-[#E5E0D5] bg-white text-[#181D16] hover:border-[#25361B]"
            }`}
          >
            <p className="text-[11px] font-semibold opacity-80">{s}</p>
            <p className="mt-1 text-xl font-extrabold">{stageCounts[s] || 0}</p>
          </button>
        ))}
      </div>

      {/* Main CRM Panel */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#181D16]">
              نظام إدارة العملاء الزراعي (CRM)
            </h2>
            <p className="text-xs text-[#5B6356]">
              متابعة المزارعين، المحاصيل، المساحات، الملاحظات، ومواعيد التواصل
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-[#8A9183]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالاسم، الموبايل، أو المحصول..."
                className="rounded-lg border border-[#C9C2B2] py-2 pr-9 pl-3 text-xs focus:border-[#25361B] focus:outline-none"
              />
            </div>

            <button
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E69D36] px-4 py-2 text-xs font-extrabold text-[#181D16] hover:bg-[#d68d28]"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة عميل جديد</span>
            </button>

            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25361B] px-4 py-2 text-xs font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
            >
              <Download className="h-4 w-4" />
              <span>تصدير Excel</span>
            </button>
          </div>
        </div>

        {/* Add New Customer Form */}
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="mb-6 grid gap-3 rounded-xl border border-[#C9C2B2] bg-[#F6F4EE] p-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسم العميل / المزارع *"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="رقم الموبايل *"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value)}
              placeholder="المحافظة"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="المركز / القرية"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="المحصول الرئيسي (مثال: طماطم)"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={farmArea}
              onChange={(e) => setFarmArea(e.target.value)}
              placeholder="المساحة (مثال: 5 فدان)"
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as Customer["stage"])}
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs font-bold"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={nextFollowUp}
              onChange={(e) => setNextFollowUp(e.target.value)}
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs"
            />
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ملاحظات المتابعة (احتياجات العميل، العروض المقترحة...)"
              rows={2}
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-xs sm:col-span-2 lg:col-span-3"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#25361B] py-2 text-xs font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
            >
              حفظ العميل
            </button>
          </form>
        )}

        {/* Customers List */}
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#5B6356]">
            لا يوجد عملاء مطابقون للبحث.
          </p>
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => {
              const customerOrders = orders.filter(
                (o) => o.phone.trim() === c.phone.trim()
              );
              const totalSpent = customerOrders.reduce(
                (sum, o) => sum + o.total,
                0
              );
              const cleanPhone = c.phone.replace(/\D/g, "");
              const waPhone = cleanPhone.startsWith("0")
                ? `2${cleanPhone}`
                : cleanPhone;
              const waMsg = encodeURIComponent(
                `أهلاً أ/ ${c.name}، معك فريق معيار الزراعية بخصوص متابعة محصول (${c.crop}).`
              );

              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#E5E0D5] bg-[#F6F4EE]/35 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E0D5] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-[#181D16]">
                          {c.name}
                        </h3>
                        <span className="text-xs font-bold text-[#5B6356]">
                          ({c.phone})
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#5B6356]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#25361B]" />
                          {c.governorate} {c.address ? `— ${c.address}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Sprout className="h-3.5 w-3.5 text-[#25361B]" />
                          المحصول: {c.crop} ({c.farmArea || "—"})
                        </span>
                        {c.nextFollowUp && (
                          <span className="inline-flex items-center gap-1 font-bold text-[#E69D36]">
                            <Calendar className="h-3.5 w-3.5" />
                            متابعة: {c.nextFollowUp}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="ml-2 text-left">
                        <p className="text-sm font-extrabold text-[#25361B]">
                          {totalSpent} ج.م
                        </p>
                        <p className="text-[11px] text-[#5B6356]">
                          {customerOrders.length} طلبات
                        </p>
                      </div>

                      <select
                        value={c.stage}
                        onChange={(e) =>
                          handleStageChange(
                            c.id,
                            e.target.value as Customer["stage"]
                          )
                        }
                        className="rounded-lg border border-[#C9C2B2] bg-white px-2.5 py-1.5 text-xs font-bold"
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <a
                        href={`https://wa.me/${waPhone}?text=${waMsg}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#25361B] px-3 py-1.5 text-xs font-bold text-[#F6F4EE] hover:bg-[#1B2813]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>واتساب</span>
                      </a>

                      <button
                        onClick={() => handleDelete(c.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notes & Follow-Up Editor */}
                  <div className="mt-3">
                    {editingId === c.id ? (
                      <div className="grid gap-2 sm:grid-cols-4">
                        <input
                          type="text"
                          value={editCrop}
                          onChange={(e) => setEditCrop(e.target.value)}
                          placeholder="المحصول"
                          className="rounded-lg border border-[#C9C2B2] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editArea}
                          onChange={(e) => setEditArea(e.target.value)}
                          placeholder="المساحة"
                          className="rounded-lg border border-[#C9C2B2] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="date"
                          value={editFollowUp}
                          onChange={(e) => setEditFollowUp(e.target.value)}
                          className="rounded-lg border border-[#C9C2B2] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          onClick={() => handleSaveDetails(c.id)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#25361B] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <Save className="h-3.5 w-3.5" /> حفظ التعديلات
                        </button>
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="ملاحظات المتابعة..."
                          rows={2}
                          className="rounded-lg border border-[#C9C2B2] bg-white px-2.5 py-1.5 text-xs sm:col-span-4"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-[#5B6356]">
                          <strong className="text-[#181D16]">ملاحظات:</strong>{" "}
                          {c.notes || "لا توجد ملاحظات بعد"}
                        </p>
                        <button
                          onClick={() => {
                            setEditingId(c.id);
                            setEditNotes(c.notes || "");
                            setEditFollowUp(c.nextFollowUp || "");
                            setEditCrop(c.crop || "");
                            setEditArea(c.farmArea || "");
                          }}
                          className="shrink-0 text-xs font-bold text-[#25361B] underline"
                        >
                          تعديل الملاحظات والمتابعة
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
