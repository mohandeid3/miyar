import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HomeShowcase } from "@/components/HomeShowcase";
import { readDb } from "@/lib/db";
import {
  Users,
  MessageSquare,
  Sprout,
  ShoppingBag,
  Tag,
  Stethoscope,
  ArrowLeft,
  CheckCircle2,
  UserPlus,
  Compass,
  TrendingUp,
  Building2,
  Leaf,
  Store,
  ThumbsUp,
  Layers,
} from "lucide-react";

export const metadata: Metadata = {
  title: "معيار | كل ما تحتاجه في عالم الزراعة في مكان واحد",
  description:
    "مجتمع يجمع المزارعين والمهندسين والخبراء والتجار لتبادل الخبرات واكتشاف المنتجات الزراعية وبناء فرص جديدة.",
  openGraph: {
    title: "معيار | المنصة الزراعية الاجتماعية والتجارية",
    description:
      "مجتمع يجمع المزارعين والمهندسين والخبراء والتجار لتبادل الخبرات واكتشاف المنتجات الزراعية.",
    locale: "ar_EG",
    type: "website",
  },
};

const FEATURES = [
  {
    title: "مجتمع زراعي متكامل",
    desc: "مساحة تفاعلية تجمع المزارعين والمهندسين والتجار لتبادل الخبرات اليومية ومتابعة أخبار المحاصيل.",
    icon: Users,
  },
  {
    title: "مشاركة الخبرات والتجارب",
    desc: "انشر تجاربك الحقلية بالصور والفيديو، واستفد من حلول عملية مجرّبة في أرض الواقع.",
    icon: MessageSquare,
  },
  {
    title: "مجموعات متخصصة حسب المحاصيل",
    desc: "مراكز ومجموعات منظمة للقمح والطماطم والفراولة والبطاطس والموالح لتركيز النقاش الفني.",
    icon: Layers,
  },
  {
    title: "متجر للمنتجات الزراعية",
    desc: "تصفح البذور والأسمدة وأنظمة الري ومستلزمات الزراعة المنزلية بأسعار واضحة وتوصيل مباشر.",
    icon: ShoppingBag,
  },
  {
    title: "اكتشاف المنتجات والعروض",
    desc: "قارن المواصفات، استفد من باقات التوفير للكميات، واطلب عروض أسعار جملة بسهولة.",
    icon: Tag,
  },
  {
    title: "التواصل مع المهندسين والخبراء",
    desc: "اطرح مشكلات محصولك بنموذج منظم واحصل على إرشاد فني موثوق ومباشر.",
    icon: Stethoscope,
  },
];

const STEPS = [
  {
    num: "01",
    title: "أنشئ حسابك",
    desc: "سجّل في أقل من دقيقة، حدد دورك الزراعي ومحافظتك واهتماماتك.",
    icon: UserPlus,
  },
  {
    num: "02",
    title: "تواصل مع المجتمع الزراعي",
    desc: "تابع المهندسين والمزارعين، وانضم لمجموعات المحاصيل التي تهمك.",
    icon: Compass,
  },
  {
    num: "03",
    title: "تعلّم وشارك واكتشف وتسوّق",
    desc: "شارك تجاربك، اكتشف المنتجات المناسبة لمحصولك، وأتمم طلباتك من مكان واحد.",
    icon: TrendingUp,
  },
];

const AUDIENCES = [
  {
    title: "المزارعون",
    desc: "حلول عملية لمشاكل المحاصيل، متابعة المواسم، وطلب المستلزمات بسهولة.",
    icon: Sprout,
  },
  {
    title: "المهندسون الزراعيون",
    desc: "بناء ملف مهني موثوق، مشاركة المعرفة الفنية، والوصول لأصحاب المزارع.",
    icon: Stethoscope,
  },
  {
    title: "الخبراء والباحثون",
    desc: "نشر الإرشادات الميدانية والتجارب الحقلية ومناقشة التحديات الزراعية.",
    icon: CheckCircle2,
  },
  {
    title: "التجار والموزعون",
    desc: "عرض المنتجات، استقبال طلبات الجملة (RFQ)، وبناء قاعدة عملاء نشطة.",
    icon: Store,
  },
  {
    title: "الشركات الزراعية",
    desc: "حضور رقمي احترافي، ربط المحتوى التوعوي بالمنتجات، وتوسيع الانتشار.",
    icon: Building2,
  },
  {
    title: "المهتمون بالزراعة المنزلية",
    desc: "أدلة مبسطة ومستلزمات جاهزة لزراعة البلكونة والأسطح من البذرة للحصاد.",
    icon: Leaf,
  },
];

const CROP_HUBS = ["القمح", "الطماطم", "الفراولة", "البطاطس", "الموالح"];

export default function Home() {
  const db = readDb();
  const livePosts = (db.posts || []).slice(0, 3);
  const previewProducts = (db.products || []).slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EE] text-[#181D16]">
      <Navbar />

      <main className="flex-1">
        {/* B. HERO SECTION */}
        <section className="border-b border-[#E5E0D5] bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E0D5] bg-[#F6F4EE] px-3.5 py-1 text-xs font-bold text-[#25361B]">
                <span className="h-2 w-2 rounded-full bg-[#25361B]" />
                <span>منصة معيار للزراعة والتجارة</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.2] tracking-tight text-[#181D16] sm:text-5xl">
                كل ما تحتاجه في عالم الزراعة... في مكان واحد
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5B6356] sm:text-lg">
                مجتمع يجمع المزارعين والمهندسين والخبراء والتجار، لتبادل الخبرات
                واكتشاف المنتجات الزراعية وبناء فرص جديدة.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="ui-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm shadow-xs"
                >
                  <span>انضم للمجتمع</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="ui-btn-secondary inline-flex items-center gap-2 px-6 py-3.5 text-sm"
                >
                  <span>اكتشف المنصة</span>
                </a>
              </div>
            </div>

            {/* Live Product Interface Showcase (Real App Data, Not Generic Stock) */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#F6F4EE] shadow-[0_16px_48px_rgba(24,29,22,0.08)]">
                {/* Mock App Top Bar */}
                <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-white px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E5E0D5]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E5E0D5]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E5E0D5]" />
                  </div>
                  <span className="text-[11px] font-bold text-[#5B6356]">
                    واجهة منصة معيار المباشرة
                  </span>
                  <Link
                    href="/community"
                    className="text-[11px] font-extrabold text-[#25361B] hover:underline"
                  >
                    فتح التطبيق ←
                  </Link>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-12">
                  {/* Live Feed Column */}
                  <div className="space-y-3 sm:col-span-7">
                    <p className="text-[11px] font-extrabold text-[#5B6356]">
                      مناقشات المجتمع الآن
                    </p>
                    {livePosts.slice(0, 2).map((post) => (
                      <Link
                        key={post.id}
                        href="/community"
                        className="block rounded-xl border border-[#E5E0D5] bg-white p-3.5 transition hover:border-[#25361B]/40"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-extrabold text-[#181D16]">
                            {post.author}
                          </span>
                          <span className="rounded-md bg-[#F0ECE2] px-2 py-0.5 font-bold text-[#25361B]">
                            {post.crop}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5B6356]">
                          {post.content}
                        </p>
                        <div className="mt-2.5 flex items-center gap-3 text-[11px] font-bold text-[#7A8275]">
                          <span className="inline-flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" />
                            {post.likes || 0}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            {post.replies?.length || 0}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Live Marketplace Column */}
                  <div className="space-y-3 sm:col-span-5">
                    <p className="text-[11px] font-extrabold text-[#5B6356]">
                      من المتجر الزراعي
                    </p>
                    {previewProducts.slice(0, 2).map((p) => (
                      <Link
                        key={p.id}
                        href={`/store/${p.slug}`}
                        className="flex items-center gap-2.5 rounded-xl border border-[#E5E0D5] bg-white p-2.5 transition hover:border-[#25361B]/40"
                      >
                        <img
                          src={
                            p.sku
                              ? `/packets/${p.sku}-front.png`
                              : `/images/${p.image_filename}`
                          }
                          alt={p.name}
                          className="h-12 w-12 shrink-0 rounded-lg bg-[#F6F4EE] object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-extrabold text-[#181D16]">
                            {p.name}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-[#25361B]">
                            {p.price} ج.م
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. PLATFORM FEATURES */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold text-[#25361B]">مميزات المنصة</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
              منظومة متكاملة تربط المعرفة الزراعية بالتجارة
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="ui-card p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25361B]/10 text-[#25361B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#181D16]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6356]">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* D. HOW IT WORKS */}
        <section className="border-y border-[#E5E0D5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#25361B]">كيف تعمل المنصة</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                ثلاث خطوات بسيطة لتبدأ رحلتك داخل معيار
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.num}
                    className="rounded-2xl border border-[#E5E0D5] bg-[#F6F4EE]/60 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25361B] text-[#E29B32]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#8A9183]">
                        {s.num}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-extrabold text-[#181D16]">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5B6356]">
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* E. COMMUNITY PREVIEW */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#25361B]">المجتمع الزراعي</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                مناقشات حقيقية ومجموعات متخصصة لكل محصول
              </h2>
            </div>
            <Link
              href="/community"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#25361B] hover:underline"
            >
              <span>تصفح المجتمع</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CROP_HUBS.map((crop) => (
              <Link
                key={crop}
                href={`/crops/${encodeURIComponent(crop)}`}
                className="rounded-full border border-[#E5E0D5] bg-white px-4 py-1.5 text-xs font-bold text-[#181D16] hover:border-[#25361B] hover:text-[#25361B]"
              >
                مركز {crop}
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {livePosts.map((post) => (
              <Link
                key={post.id}
                href="/community"
                className="ui-card ui-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#181D16]">
                      {post.author}
                    </span>
                    <span className="rounded-md bg-[#F0ECE2] px-2.5 py-0.5 font-bold text-[#25361B]">
                      {post.crop}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#5B6356]">
                    {post.content}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-4 border-t border-[#F0ECE2] pt-3 text-xs font-bold text-[#5B6356]">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {post.likes || 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {post.replies?.length || 0} تعليق
                  </span>
                  <span className="mr-auto text-[11px]">{post.createdAt}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* F. MARKETPLACE PREVIEW */}
        <section className="border-y border-[#E5E0D5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold text-[#25361B]">المتجر الزراعي</p>
                <h2 className="mt-2 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
                  منتجات زراعية معتمدة جاهزة للطلب المباشر
                </h2>
              </div>
              <Link
                href="/store"
                className="ui-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs"
              >
                <span>دخول المتجر الكامل</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>

            <HomeShowcase products={db.products} />
          </div>
        </section>

        {/* G. WHO IS IT FOR */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold text-[#25361B]">لمن هذه المنصة؟</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#181D16] sm:text-3xl">
              مصممة لكل فئات القطاع الزراعي في مصر
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCES.map((a) => {
              const Icon = a.icon;
              return (
                <div key={a.title} className="ui-card p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0ECE2] text-[#25361B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#181D16]">
                      {a.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#5B6356]">
                    {a.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* H. FINAL CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="rounded-3xl bg-[#1E2B16] px-6 py-14 text-center text-white sm:px-12">
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
              مكانك وسط مجتمع الزراعة بيبدأ من هنا
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C5CEBC] sm:text-base">
              انضم لمجتمع يجمع المعرفة والخبرة والفرص في منصة واحدة.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E29B32] px-7 py-3.5 text-sm font-extrabold text-[#181D16] transition hover:bg-[#d18c24]"
              >
                <span>أنشئ حسابك الآن</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <span>تصفح المتجر</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* I. FOOTER */}
      <footer className="border-t border-[#E5E0D5] bg-white py-12 text-[#5B6356]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <img
                src="/brand/maasara-icon-app.svg"
                alt="معيار"
                className="h-8 w-8 rounded-lg bg-[#25361B] p-1"
              />
              <span className="text-base font-extrabold text-[#181D16]">
                معيار
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed">
              منصة زراعية اجتماعية وتجارية متكاملة تجمع المزارعين والمهندسين والتجار في مصر.
            </p>
          </div>

          <div>
            <p className="text-xs font-extrabold text-[#181D16]">التنقل</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/" className="hover:text-[#25361B]">الرئيسية</Link></li>
              <li><Link href="/search" className="hover:text-[#25361B]">البحث الشامل</Link></li>
              <li><Link href="/articles" className="hover:text-[#25361B]">المقالات الزراعية</Link></li>
              <li><Link href="/login" className="hover:text-[#25361B]">تسجيل الدخول</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold text-[#181D16]">المجتمع</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/community" className="hover:text-[#25361B]">المجتمع الزراعي</Link></li>
              <li><Link href="/reels" className="hover:text-[#25361B]">فيديوهات الريلز</Link></li>
              <li><Link href="/groups" className="hover:text-[#25361B]">المجموعات</Link></li>
              <li><Link href="/crops/%D8%A7%D9%84%D9%82%D9%85%D8%AD" className="hover:text-[#25361B]">مراكز المحاصيل</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold text-[#181D16]">المتجر والخدمات</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/store" className="hover:text-[#25361B]">المتجر الزراعي</Link></li>
              <li><Link href="/expert" className="hover:text-[#25361B]">الاستشارات الفنية</Link></li>
              <li><Link href="/calculator" className="hover:text-[#25361B]">حاسبة التسميد</Link></li>
              <li><Link href="/orders" className="hover:text-[#25361B]">متابعة الطلبات</Link></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[#F0ECE2] px-4 pt-6 text-xs sm:px-6">
          <p>© 2026 معيار (Miyar). جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-[#25361B]">سياسة الخصوصية</Link>
            <Link href="/about" className="hover:text-[#25361B]">الشروط والأحكام</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
