"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  User,
  MessageCircle,
  Bell,
  UserPlus,
  Search,
  Home,
  Users,
  Film,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/community", label: "المجتمع" },
  { href: "/reels", label: "الريلز" },
  { href: "/store", label: "المتجر" },
  { href: "/expert", label: "الاستشارات" },
  { href: "/articles", label: "المقالات" },
  { href: "/calculator", label: "الحاسبة" },
];

const MOBILE_TABS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/community", label: "المجتمع", icon: Users },
  { href: "/reels", label: "الريلز", icon: Film },
  { href: "/store", label: "المتجر", icon: ShoppingBag },
  { href: "/login", label: "حسابي", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const [navUser, setNavUser] = useState<{
    name: string;
    avatar?: string;
  } | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<
    { id: string; type?: string; title: string; subtitle: string; href: string }[]
  >([]);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let myName = "";
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        setNavUser(parsed);
        myName = parsed.name || "";
      }
    } catch {
      // ignore
    }

    if (!myName) return;
    const fetchNotifs = () => {
      fetch(`/api/notifications?user=${encodeURIComponent(myName)}`)
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setNotifs(data);
        })
        .catch(() => {});
    };
    fetchNotifs();
    const timer = setInterval(fetchNotifs, 8000);
    return () => clearInterval(timer);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1E2B16]/95 text-[#F6F4EE] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src="/brand/maasara-icon-app.svg"
              alt="معيار"
              className="h-9 w-9 rounded-xl bg-[#25361B] p-1 ring-1 ring-white/15"
            />
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-white">
                معيار
              </span>
              <span className="hidden text-[10px] font-medium text-[#C5CEBC] sm:block">
                المجتمع والمتجر الزراعي
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                    active
                      ? "bg-[#E29B32] text-[#181D16] shadow-xs"
                      : "text-[#D9DFD3] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions (Search, Messages, Notifications, Account) */}
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              aria-label="بحث شامل"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#F6F4EE] hover:bg-white/20"
            >
              <Search className="h-4 w-4" />
            </Link>

            <Link
              href="/messages"
              aria-label="الرسائل"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#F6F4EE] hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
            </Link>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="الإشعارات"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#F6F4EE] hover:bg-white/20"
              >
                <Bell className="h-4 w-4" />
                {notifs.length > 0 && (
                  <span className="absolute -top-1 -left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">
                    {notifs.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute left-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white text-[#181D16] shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] px-4 py-3">
                    <span className="text-sm font-extrabold">الإشعارات</span>
                    <span className="text-xs font-bold text-[#5B6356]">
                      {notifs.length}
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F0ECE2]">
                    {notifs.length === 0 ? (
                      <p className="p-6 text-center text-xs text-[#5B6356]">
                        لا توجد إشعارات جديدة حاليًا
                      </p>
                    ) : (
                      notifs.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-[#F6F4EE]"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25361B]/10 text-[#25361B]">
                            {n.type === "follow" ? (
                              <UserPlus className="h-4 w-4" />
                            ) : (
                              <Bell className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold">{n.title}</p>
                            <p className="mt-0.5 truncate text-[11px] text-[#5B6356]">
                              {n.subtitle}
                            </p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              {navUser?.avatar ? (
                <img
                  src={navUser.avatar}
                  alt={navUser.name}
                  className="h-6 w-6 rounded-full object-cover ring-1 ring-white/30"
                />
              ) : (
                <User className="h-4 w-4" />
              )}
              <span className="hidden max-w-[90px] truncate sm:inline">
                {navUser ? navUser.name.split(" ")[0] : "حسابي"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t border-[#E5E0D5] bg-white/95 px-1 py-1.5 backdrop-blur-md lg:hidden">
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-bold ${
                active ? "text-[#25361B]" : "text-[#5B6356]"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${active ? "text-[#25361B]" : "text-[#7A8275]"}`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
