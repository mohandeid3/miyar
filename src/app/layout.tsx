import type { Metadata } from "next";
import { Amiri, Tajawal } from "next/font/google";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import "./globals.css";

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://miyar.store"
  ),
  alternates: {
    canonical: "./",
  },
  title: "معيار (Miyar) | سوق المستلزمات الزراعية والاستشارات",
  description:
    "منصة معيار: أكثر من 400 منتج زراعي معتمد، استشارات ميدانية، تشخيص أمراض النباتات، ومتابعة الطقس الزراعي.",
  icons: {
    icon: "/brand/maasara-icon-app.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${tajawal.variable} ${amiri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F4EE] pb-16 text-[#181D16] font-sans lg:pb-0">
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
