"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  Sprout,
  Send,
  User,
  ImagePlus,
  X,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";

interface RecommendedProduct {
  id: number;
  slug: string;
  name: string;
  price: number;
  unit: string;
  image_filename?: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  imagePreview?: string;
  recommended?: RecommendedProduct[];
}

const CROPS = ["عام", "القمح", "الطماطم", "البطاطس", "الموالح", "الذرة", "الخضروات"];
const MODES = ["تشخيص مرض أو آفة", "برنامج تسميد", "جدول ري", "مكافحة حشائش"];

const QUICK_PROMPTS = [
  "ما سبب اصفرار أوراق المحصول؟",
  "أفضل برنامج تسميد لزيادة الإنتاجية",
  "كيف أقي المحصول من الآفات الفطرية؟",
];

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "أهلاً بك في مركز الاستشارات الزراعية من معيار. اختر المحصول ونوع الاستشارة من القائمة الجانبية، ثم اكتب سؤالك أو ارفع صورة للورقة المصابة وسأرشح لك العلاج والمنتجات المناسبة.",
};

export default function ExpertPage() {
  const [crop, setCrop] = useState("القمح");
  const [mode, setMode] = useState("تشخيص مرض أو آفة");
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    base64: string;
    mimeType: string;
    preview: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      setSelectedImage({
        base64,
        mimeType: file.type,
        preview: result,
      });
    };
    reader.readAsDataURL(file);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if ((!trimmed && !selectedImage) || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed || `تشخيص صورة لمحصول ${crop}`,
      imagePreview: selectedImage?.preview,
    };

    const imagePayload = selectedImage
      ? { imageBase64: selectedImage.base64, mimeType: selectedImage.mimeType }
      : {};

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSelectedImage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/expert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          crop,
          mode,
          ...imagePayload,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply || "حدث خطأ، حاول مرة أخرى.",
          recommended: data.recommended || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "تعذر الاتصال بالخادم، تأكد من تشغيل التطبيق.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB]">
      <Navbar />

      <main className="mx-auto grid w-full max-w-[1600px] flex-1 gap-6 px-4 py-6 sm:px-8 lg:grid-cols-12 lg:px-12">
        {/* Sidebar: Crop & Mode Selector */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-[#E2DDD2] bg-white p-5">
            <h1 className="text-xl font-extrabold text-[#1F241D]">
              مركز الاستشارات الزراعية
            </h1>
            <p className="mt-1 text-xs text-[#5C6454]">
              حدد محصولك ونوع الاستشارة للحصول على إجابة دقيقة
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-xs font-bold text-[#1F241D]">
                اختر المحصول
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CROPS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCrop(c)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      crop === c
                        ? "bg-[#3B4D2B] text-[#F5F2EB]"
                        : "border border-[#E2DDD2] bg-[#F5F2EB] text-[#1F241D] hover:bg-[#EAE5DA]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-xs font-bold text-[#1F241D]">
                نوع الاستشارة
              </label>
              <div className="space-y-1.5">
                {MODES.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`w-full rounded-lg px-3 py-2 text-right text-xs font-bold transition ${
                      mode === m
                        ? "bg-[#EAE5DA] text-[#3B4D2B] border border-[#3B4D2B]"
                        : "border border-[#E2DDD2] bg-white text-[#5C6454] hover:bg-[#F5F2EB]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setMessages([INITIAL_MESSAGE])}
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#C9C2B2] py-2 text-xs font-bold text-[#5C6454] hover:bg-[#F5F2EB]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>بدء استشارة جديدة</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#E2DDD2] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1F241D]">أسئلة سريعة</h2>
            <div className="mt-3 space-y-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="w-full rounded-lg border border-[#E2DDD2] bg-[#F5F2EB] px-3 py-2 text-right text-xs font-medium text-[#1F241D] transition hover:bg-[#EAE5DA]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="flex flex-col rounded-2xl border border-[#E2DDD2] bg-white p-4 sm:p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-[#E2DDD2] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B4D2B] text-[#F5F2EB]">
                <Sprout className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#1F241D]">
                  الخبير الزراعي — معيار
                </p>
                <p className="text-[11px] text-[#5C6454]">
                  المحصول: {crop} • {mode}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-[#EAE5DA] px-2.5 py-1 text-[11px] font-bold text-[#3B4D2B]">
              متصل
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto py-2">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-3">
                <div
                  className={`flex items-start gap-3 ${
                    msg.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      msg.role === "user"
                        ? "bg-[#1F241D] text-[#F5F2EB]"
                        : "bg-[#EAE5DA] text-[#3B4D2B]"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Sprout className="h-4 w-4" />
                    )}
                  </div>
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#3B4D2B] text-[#F5F2EB]"
                        : "bg-[#F5F2EB] text-[#1F241D]"
                    }`}
                  >
                    {msg.imagePreview && (
                      <img
                        src={msg.imagePreview}
                        alt="صورة النبات"
                        className="mb-2 max-h-48 rounded-lg object-cover"
                      />
                    )}
                    <p>{msg.content}</p>
                  </div>
                </div>

                {/* Recommended Store Products */}
                {msg.recommended && msg.recommended.length > 0 && (
                  <div className="mr-12 rounded-xl border border-[#E2DDD2] bg-[#F5F2EB]/60 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#3B4D2B]">
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>منتجات مقترحة من متجر معيار:</span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {msg.recommended.map((p) => (
                        <Link
                          key={p.id}
                          href={`/store/${p.slug}`}
                          className="flex items-center gap-2 rounded-lg border border-[#E2DDD2] bg-white p-2 transition hover:border-[#3B4D2B]"
                        >
                          {p.image_filename && (
                            <img
                              src={`/images/${p.image_filename}`}
                              alt={p.name}
                              className="h-10 w-10 shrink-0 rounded object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#1F241D]">
                              {p.name}
                            </p>
                            <p className="text-[11px] font-extrabold text-[#3B4D2B]">
                              {p.price} ج.م
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#5C6454]">
                <Sprout className="h-4 w-4 animate-pulse text-[#3B4D2B]" />
                <span>جاري الفحص وتجهيز التوصية...</span>
              </div>
            )}
          </div>

          {/* Image Preview */}
          {selectedImage && (
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#E2DDD2] bg-[#F5F2EB] p-2">
              <img
                src={selectedImage.preview}
                alt="معاينة"
                className="h-14 w-14 rounded-md object-cover"
              />
              <span className="flex-1 text-xs font-semibold text-[#5C6454]">
                صورة جاهزة للفحص والتشخيص
              </span>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="rounded-md p-1 text-[#5C6454] hover:bg-[#EAE5DA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="mt-4 flex gap-2 border-t border-[#E2DDD2] pt-4"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="رفع صورة نبات"
              className="inline-flex items-center justify-center rounded-xl border border-[#C9C2B2] bg-[#F5F2EB] px-3.5 text-[#3B4D2B] transition hover:bg-[#EAE5DA]"
            >
              <ImagePlus className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`اكتب سؤالك عن ${crop} أو ارفع صورة...`}
              className="flex-1 rounded-xl border border-[#C9C2B2] bg-white px-4 py-3 text-sm text-[#1F241D] placeholder:text-[#8A9183] focus:border-[#3B4D2B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || (!input.trim() && !selectedImage)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B4D2B] px-5 py-3 text-sm font-bold text-[#F5F2EB] transition hover:bg-[#2E3D21] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>إرسال</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
