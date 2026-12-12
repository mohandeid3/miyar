import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export interface NotificationItem {
  id: string;
  type: "follow" | "message" | "comment";
  title: string;
  subtitle: string;
  href: string;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userName = searchParams.get("user")?.trim();
  if (!userName) {
    return NextResponse.json([]);
  }

  const db = readDb();
  const notifications: NotificationItem[] = [];

  // 1. Followers
  const me = (db.users || []).find((u) => u.name.trim() === userName);
  if (me?.followers) {
    for (const follower of [...me.followers].reverse()) {
      notifications.push({
        id: `follow-${follower}`,
        type: "follow",
        title: `قام ${follower} بمتابعتك`,
        subtitle: "اضغط لعرض الملف الشخصي",
        href: `/profile/${encodeURIComponent(follower)}`,
      });
    }
  }

  // 2. Incoming Direct Messages
  const incomingMsgs = (db.messages || [])
    .filter((m) => m.to.trim() === userName)
    .slice(-8)
    .reverse();

  for (const m of incomingMsgs) {
    notifications.push({
      id: `msg-${m.id}`,
      type: "message",
      title: `رسالة جديدة من ${m.from}`,
      subtitle: m.text.slice(0, 50),
      href: `/messages?to=${encodeURIComponent(m.from)}`,
    });
  }

  // 3. Comments on my posts
  const myPosts = (db.posts || []).filter((p) => p.author.trim() === userName);
  for (const p of myPosts) {
    for (const r of [...p.replies].reverse().slice(0, 3)) {
      if (r.author.trim() !== userName) {
        notifications.push({
          id: `reply-${r.id}`,
          type: "comment",
          title: `علّق ${r.author} على منشورك`,
          subtitle: r.text.slice(0, 50),
          href: "/community",
        });
      }
    }
  }

  return NextResponse.json(notifications.slice(0, 15));
}
