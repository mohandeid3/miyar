"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  Send,
  MessageCircle,
  Search,
  Check,
  CheckCheck,
  ArrowRight,
} from "lucide-react";
import type { DirectMessage } from "@/lib/db";

const DEFAULT_CONTACTS = [
  "م. طارق السعيد",
  "م. سارة حسن",
  "د. كريم المنشاوي",
  "الحاج محمود عبد الله",
];

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4EE]" />}>
      <MessagesContent />
    </Suspense>
  );
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const initialTo = searchParams.get("to") || DEFAULT_CONTACTS[0];

  const [currentUser, setCurrentUser] = useState<string>("");
  const [selectedContact, setSelectedContact] = useState<string>(initialTo);
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(
    Boolean(searchParams.get("to"))
  );
  const [contacts, setContacts] = useState<string[]>(DEFAULT_CONTACTS);
  const [avatarsMap, setAvatarsMap] = useState<Record<string, string>>({});
  const [contactSearch, setContactSearch] = useState("");
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadMessages(userName: string) {
    const [msgRes, usersRes] = await Promise.all([
      fetch(`/api/messages?user=${encodeURIComponent(userName)}`),
      fetch("/api/users"),
    ]);
    const data: DirectMessage[] = await msgRes.json();
    const registeredUsers: { name: string; avatar?: string }[] =
      await usersRes.json();
    setMessages(data);

    const aMap: Record<string, string> = {};
    registeredUsers.forEach((u) => {
      if (u.name && u.avatar) aMap[u.name.trim()] = u.avatar;
    });
    setAvatarsMap(aMap);

    const dynamicContacts = new Set(DEFAULT_CONTACTS);
    if (initialTo && initialTo !== userName) dynamicContacts.add(initialTo);
    registeredUsers.forEach((u) => {
      if (u.name && u.name !== userName) dynamicContacts.add(u.name);
    });
    data.forEach((m) => {
      if (m.from !== userName) dynamicContacts.add(m.from);
      if (m.to !== userName) dynamicContacts.add(m.to);
    });
    setContacts(Array.from(dynamicContacts));
  }

  useEffect(() => {
    let myName = "";
    try {
      const saved = localStorage.getItem("maasara_user");
      if (saved) myName = JSON.parse(saved).name || "";
    } catch {
      // ignore
    }
    setCurrentUser(myName);
    if (!myName) return;

    loadMessages(myName);
    const interval = setInterval(() => loadMessages(myName), 3000);
    return () => clearInterval(interval);
  }, [initialTo]);

  useEffect(() => {
    if (!currentUser || !selectedContact) return;
    fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: selectedContact, to: currentUser }),
    }).catch(() => {});
  }, [currentUser, selectedContact, messages.length]);

  const activeThread = messages.filter(
    (m) =>
      (m.from === currentUser && m.to === selectedContact) ||
      (m.from === selectedContact && m.to === currentUser)
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread.length, selectedContact]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !text.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: currentUser,
        to: selectedContact,
        text: text.trim(),
      }),
    });
    if (res.ok) {
      setText("");
      loadMessages(currentUser);
    }
  }

  const filteredContacts = contacts.filter((c) =>
    c.toLowerCase().includes(contactSearch.trim().toLowerCase())
  );

  return (
    <div className="flex h-screen flex-col bg-[#F6F4EE]">
      <Navbar />

      {!currentUser ? (
        <main className="flex flex-1 items-center justify-center px-4">
          <div className="ui-card max-w-md p-8 text-center">
            <MessageCircle className="mx-auto h-12 w-12 text-[#25361B]" />
            <h1 className="mt-4 text-xl font-extrabold text-[#181D16]">
              الرسائل الخاصة — معيار
            </h1>
            <p className="mt-2 text-sm text-[#5B6356]">
              سجّل دخولك أولاً لتبادل الرسائل المباشرة مع المزارعين والمهندسين.
            </p>
            <Link
              href="/login"
              className="ui-btn-primary mt-5 inline-block px-6 py-2.5 text-sm"
            >
              تسجيل الدخول / إنشاء حساب
            </Link>
          </div>
        </main>
      ) : (
        <main className="mx-auto grid w-full max-w-7xl flex-1 overflow-hidden border-x border-[#E5E0D5] bg-white md:my-4 md:rounded-2xl md:border md:shadow-xs md:grid-cols-12">
          {/* Contacts Sidebar */}
          <aside
            className={`${
              mobileShowChat ? "hidden md:flex" : "flex"
            } flex-col border-l border-[#E5E0D5] bg-white md:col-span-4 lg:col-span-3`}
          >
            <div className="border-b border-[#E5E0D5] p-4">
              <h1 className="text-base font-extrabold text-[#181D16]">
                المحادثات ({contacts.length})
              </h1>
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8275]" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="ابحث عن عضو أو مهندس..."
                  className="ui-input py-2 pr-9 pl-3 text-xs"
                />
              </div>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-2.5">
              {filteredContacts.map((c) => {
                const thread = messages.filter(
                  (m) =>
                    (m.from === currentUser && m.to === c) ||
                    (m.from === c && m.to === currentUser)
                );
                const unreadCount = thread.filter(
                  (m) => m.from === c && m.to === currentUser && !m.read
                ).length;
                const lastMsg = thread[thread.length - 1];
                const isActive = selectedContact === c;

                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setSelectedContact(c);
                      setMobileShowChat(true);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-right transition ${
                      isActive
                        ? "bg-[#F0ECE2] text-[#181D16]"
                        : "text-[#181D16] hover:bg-[#F6F4EE]"
                    }`}
                  >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#25361B] text-sm font-extrabold text-[#F6F4EE]">
                      {avatarsMap[c.trim()] ? (
                        <img
                          src={avatarsMap[c.trim()]}
                          alt={c}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        c.charAt(0)
                      )}
                      <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold">
                          {c}
                        </span>
                        {unreadCount > 0 ? (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E29B32] px-1 text-[10px] font-extrabold text-[#181D16]">
                            {unreadCount}
                          </span>
                        ) : (
                          lastMsg && (
                            <span className="shrink-0 text-[10px] text-[#7A8275]">
                              {lastMsg.createdAt}
                            </span>
                          )
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#5B6356]">
                        {lastMsg ? lastMsg.text : "ابدأ محادثة جديدة"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Chat Thread */}
          <section
            className={`${
              mobileShowChat ? "flex" : "hidden md:flex"
            } flex-1 flex-col overflow-hidden md:col-span-8 lg:col-span-9`}
          >
            <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-white px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="rounded-lg p-1.5 text-[#5B6356] hover:bg-[#F6F4EE] md:hidden"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#25361B] text-sm font-bold text-[#F6F4EE]">
                  {avatarsMap[selectedContact.trim()] ? (
                    <img
                      src={avatarsMap[selectedContact.trim()]}
                      alt={selectedContact}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    selectedContact.charAt(0)
                  )}
                </div>
                <div>
                  <Link
                    href={`/profile/${encodeURIComponent(selectedContact)}`}
                    className="text-sm font-extrabold text-[#181D16] hover:underline"
                  >
                    {selectedContact}
                  </Link>
                  <p className="text-[11px] font-bold text-emerald-700">
                    متصل الآن
                  </p>
                </div>
              </div>
              <Link
                href={`/profile/${encodeURIComponent(selectedContact)}`}
                className="ui-btn-secondary px-3.5 py-1.5 text-xs"
              >
                عرض الملف الشخصي
              </Link>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#F6F4EE]/50 p-4 sm:p-6">
              {activeThread.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <p className="rounded-full border border-[#E5E0D5] bg-white px-6 py-2.5 text-xs font-bold text-[#5B6356]">
                    ابدأ المحادثة مع {selectedContact} الآن...
                  </p>
                </div>
              ) : (
                activeThread.map((m) => {
                  const isMine = m.from === currentUser;
                  return (
                    <div
                      key={m.id}
                      className={`flex ${
                        isMine ? "justify-start" : "justify-end"
                      }`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          isMine
                            ? "bg-[#25361B] text-[#F6F4EE]"
                            : "border border-[#E5E0D5] bg-white text-[#181D16]"
                        }`}
                      >
                        <p className="leading-relaxed">{m.text}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isMine ? "text-[#F6F4EE]/75" : "text-[#7A8275]"
                          }`}
                        >
                          <span>{m.createdAt}</span>
                          {isMine &&
                            (m.read ? (
                              <CheckCheck className="h-3.5 w-3.5 text-[#E29B32]" />
                            ) : (
                              <Check className="h-3.5 w-3.5 text-[#F6F4EE]/75" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E5E0D5] bg-white px-4 py-3 pb-20 sm:px-5 md:pb-3"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`اكتب رسالة إلى ${selectedContact}...`}
                className="ui-input flex-1 rounded-full py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25361B] text-[#F6F4EE] transition hover:bg-[#1B2813] disabled:opacity-40"
              >
                <Send className="h-4 w-4 text-[#E29B32]" />
              </button>
            </form>
          </section>
        </main>
      )}
    </div>
  );
}
