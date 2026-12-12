import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F0E8] text-[#1D221A]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <span className="rounded-full bg-[#2E3D21] px-4 py-1 text-xs font-extrabold text-[#E69D36]">
          404
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-[#1D221A]">
          الصفحة غير موجودة
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#5C6454]">
          الرابط الذي تبحث عنه قد يكون تغيّر أو لم يعد متاحًا. يمكنك الانتقال مباشرة إلى أقسام متجر ومجتمع معيار:
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[#2E3D21] px-5 py-2.5 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019]"
          >
            الصفحة الرئيسية
          </Link>
          <Link
            href="/store"
            className="rounded-xl border border-[#C9C2B2] bg-white px-5 py-2.5 text-sm font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
          >
            المتجر الزراعي
          </Link>
          <Link
            href="/community"
            className="rounded-xl border border-[#C9C2B2] bg-white px-5 py-2.5 text-sm font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
          >
            المجتمع
          </Link>
          <Link
            href="/articles"
            className="rounded-xl border border-[#C9C2B2] bg-white px-5 py-2.5 text-sm font-bold text-[#1D221A] hover:bg-[#EAE5DA]"
          >
            المقالات الزراعية
          </Link>
        </div>
      </main>
    </div>
  );
}
