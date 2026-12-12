"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { Story } from "@/lib/db";

interface StoriesBarProps {
  currentUser: { name: string; avatar?: string } | null;
}

export function StoriesBar({ currentUser }: StoriesBarProps) {
  const [stories, setStories] = useState<Story[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadStories() {
    const res = await fetch("/api/stories");
    setStories(await res.json());
  }

  useEffect(() => {
    loadStories();
  }, []);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      setPreview(data.url);
      setCreating(true);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !preview) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUser.name,
          authorAvatar: currentUser.avatar,
          image: preview,
          caption,
        }),
      });
      if (res.ok) {
        setCreating(false);
        setPreview(null);
        setCaption("");
        loadStories();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const activeStory = activeIndex !== null ? stories[activeIndex] : null;

  return (
    <>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {/* Create Story Card */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              alert("يرجى تسجيل الدخول أولاً لإضافة قصة");
              return;
            }
            fileRef.current?.click();
          }}
          className="group relative flex h-48 w-28 shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E2DDD2] bg-white shadow-xs transition hover:shadow-md"
        >
          <div className="h-32 w-full overflow-hidden bg-[#EAE5DA]">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-full w-full object-cover transition group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#2E3D21] text-2xl font-extrabold text-[#F4F0E8]">
                {currentUser ? currentUser.name.charAt(0) : "+"}
              </div>
            )}
          </div>
          <div className="relative flex flex-1 flex-col items-center justify-end pb-2.5">
            <span className="absolute -top-4 flex h-8 w-8 items-center justify-center rounded-full border-3 border-white bg-[#2E3D21] text-white shadow-xs">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-extrabold text-[#1D221A]">
              إنشاء قصة
            </span>
          </div>
        </button>

        {/* Active Stories */}
        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative h-48 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#1D221A] shadow-xs transition hover:shadow-md"
          >
            <img
              src={story.image}
              alt={story.author}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

            {/* Author Avatar Ring */}
            <div className="absolute right-2.5 top-2.5 h-9 w-9 overflow-hidden rounded-full border-2 border-[#E69D36] bg-[#2E3D21]">
              {story.authorAvatar ? (
                <img
                  src={story.authorAvatar}
                  alt={story.author}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                  {story.author.charAt(0)}
                </div>
              )}
            </div>

            <span className="absolute right-2.5 bottom-2.5 left-2.5 truncate text-right text-[11px] font-bold text-white">
              {story.author}
            </span>
          </button>
        ))}
      </div>

      {/* Create Story Modal */}
      {creating && preview && (
        <div
          onClick={() => setCreating(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePublish}
            className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h3 className="text-sm font-extrabold text-[#1D221A]">
                نشر قصة جديدة (24 ساعة)
              </h3>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-[9/14] max-h-[55vh] w-full bg-black">
              <img
                src={preview}
                alt="معاينة القصة"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-3 p-4">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="أضف تعليقاً على القصة (اختياري)..."
                className="w-full rounded-xl border border-[#C9C2B2] px-3.5 py-2 text-xs focus:border-[#2E3D21] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#2E3D21] py-2.5 text-sm font-bold text-[#F4F0E8] hover:bg-[#243019] disabled:opacity-50"
              >
                {submitting ? "جاري النشر..." : "مشاركة في القصص"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Story Viewer */}
      {activeStory && activeIndex !== null && (
        <div
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute left-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
          >
            <X className="h-6 w-6" />
          </button>

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(activeIndex - 1);
              }}
              className="absolute right-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-[#111] shadow-2xl"
          >
            {/* Story Header */}
            <div className="absolute right-0 left-0 top-0 z-10 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent p-4">
              <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#E69D36] bg-[#2E3D21]">
                {activeStory.authorAvatar ? (
                  <img
                    src={activeStory.authorAvatar}
                    alt={activeStory.author}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                    {activeStory.author.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {activeStory.author}
                </p>
                <p className="text-[11px] text-gray-300">
                  {activeStory.createdAt}
                </p>
              </div>
            </div>

            <img
              src={activeStory.image}
              alt={activeStory.author}
              className="h-full w-full object-contain"
            />

            {activeStory.caption && (
              <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/85 to-transparent p-5 text-center text-sm font-medium text-white">
                {activeStory.caption}
              </div>
            )}
          </div>

          {activeIndex < stories.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(activeIndex + 1);
              }}
              className="absolute left-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
