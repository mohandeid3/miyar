"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  Scissors,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Check,
  RotateCcw,
} from "lucide-react";

interface VideoEditorModalProps {
  videoSrc: string;
  onClose: () => void;
  onSave: (
    editedSrc: string,
    meta: { start: number; end: number; muted: boolean; aspect: string }
  ) => void;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VideoEditorModal({
  videoSrc,
  onClose,
  onSave,
}: VideoEditorModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [aspect, setAspect] = useState<"original" | "9:16" | "1:1" | "16:9">(
    "original"
  );
  const [naturalRatio, setNaturalRatio] = useState<number | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
  }, [speed]);

  function handleLoadedMetadata() {
    const v = videoRef.current;
    if (!v) return;
    const dur = Math.floor(v.duration * 10) / 10;
    setDuration(dur);
    setEndTime(dur);
    setStartTime(0);
    if (v.videoWidth && v.videoHeight) {
      setNaturalRatio(v.videoWidth / v.videoHeight);
    }
  }

  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    if (endTime > 0 && v.currentTime >= endTime) {
      v.currentTime = startTime;
      if (!playing) v.pause();
    }
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      if (v.currentTime < startTime || v.currentTime >= endTime) {
        v.currentTime = startTime;
      }
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  function handleStartChange(val: number) {
    const clamped = Math.min(val, Math.max(0, endTime - 1));
    setStartTime(clamped);
    if (videoRef.current) {
      videoRef.current.currentTime = clamped;
    }
  }

  function handleEndChange(val: number) {
    const clamped = Math.max(val, Math.min(duration, startTime + 1));
    setEndTime(clamped);
  }

  function handleReset() {
    setStartTime(0);
    setEndTime(duration);
    setMuted(false);
    setSpeed(1);
    setAspect("original");
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }

  const startPct = duration > 0 ? (startTime / duration) * 100 : 0;
  const endPct = duration > 0 ? (endTime / duration) * 100 : 100;
  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  const containerStyle =
    aspect === "original" && naturalRatio
      ? { aspectRatio: String(naturalRatio) }
      : undefined;

  const aspectClass =
    aspect === "9:16"
      ? "aspect-[9/16] h-[360px]"
      : aspect === "1:1"
        ? "aspect-square h-[340px]"
        : aspect === "16:9"
          ? "aspect-video w-full max-h-[340px]"
          : "max-h-[360px] max-w-full";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#181A17] text-[#F4F0E8] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3D21] text-[#E69D36]">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">
                استوديو تعديل الفيديو
              </h3>
              <p className="text-[11px] text-[#A3A89E]">
                قص المقطع وضبط المقاس والسرعة قبل النشر
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#A3A89E] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Studio Video Canvas */}
        <div className="flex flex-col items-center justify-center bg-[#0D0E0C] px-4 py-5">
          <div
            style={containerStyle}
            className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black shadow-lg ${aspectClass}`}
          >
            <video
              ref={videoRef}
              src={videoSrc}
              muted={muted}
              playsInline
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setPlaying(false)}
              onClick={togglePlay}
              className={`h-full w-full cursor-pointer ${
                aspect === "original" ? "object-contain" : "object-cover"
              }`}
            />
          </div>

          {/* Transport Bar */}
          <div className="mt-4 flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E69D36] text-[#1D221A] shadow-sm transition hover:bg-[#d48c28]"
              >
                {playing ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <span className="font-mono text-xs font-bold text-[#EAE5DA]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-white/5 p-1">
              {[0.5, 1, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    speed === s
                      ? "bg-[#E69D36] text-[#1D221A]"
                      : "text-[#A3A89E] hover:text-white"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unified Timeline & Aspect Controls */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Unified LTR Timeline Scrubber */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold">
              <span className="text-[#EAE5DA]">
                قص المقطع: {formatTime(startTime)} — {formatTime(endTime)}
              </span>
              <span className="rounded-full bg-[#2E3D21] px-2.5 py-0.5 text-[11px] text-[#E69D36]">
                المدة: {formatTime(Math.max(0, endTime - startTime))}
              </span>
            </div>

            <div dir="ltr" className="relative h-10 select-none">
              {/* Background Track */}
              <div className="absolute top-1/2 right-0 left-0 h-2 -translate-y-1/2 rounded-full bg-white/15" />
              {/* Active Trimmed Segment */}
              <div
                style={{
                  left: `${startPct}%`,
                  width: `${Math.max(0, endPct - startPct)}%`,
                }}
                className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#E69D36]"
              />
              {/* Live Playhead */}
              <div
                style={{ left: `${playheadPct}%` }}
                className="pointer-events-none absolute top-1 bottom-1 w-0.5 bg-white shadow"
              />
              {/* Start Range */}
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={startTime}
                onChange={(e) => handleStartChange(Number(e.target.value))}
                className="pointer-events-auto absolute inset-0 w-full cursor-pointer opacity-0"
              />
              {/* End Range */}
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={endTime}
                onChange={(e) => handleEndChange(Number(e.target.value))}
                className="pointer-events-auto absolute inset-0 w-full cursor-pointer opacity-0"
              />
              {/* Visual Handles */}
              <div
                style={{ left: `calc(${startPct}% - 7px)` }}
                className="pointer-events-none absolute top-1/2 h-4 w-3.5 -translate-y-1/2 rounded-sm border border-white bg-[#2E3D21] shadow"
              />
              <div
                style={{ left: `calc(${endPct}% - 7px)` }}
                className="pointer-events-none absolute top-1/2 h-4 w-3.5 -translate-y-1/2 rounded-sm border border-white bg-[#E69D36] shadow"
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-3 text-[11px] text-[#A3A89E]">
              <label className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5">
                <span>بداية القص</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={startTime}
                  onChange={(e) => handleStartChange(Number(e.target.value))}
                  className="w-24 accent-[#2E3D21]"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5">
                <span>نهاية القص</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={endTime}
                  onChange={(e) => handleEndChange(Number(e.target.value))}
                  className="w-24 accent-[#E69D36]"
                />
              </label>
            </div>
          </div>

          {/* Aspect Ratio */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#EAE5DA]">مقاس العرض:</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "original", label: "مقاس الفيديو الأصلي" },
                  { id: "9:16", label: "ريلز (9:16)" },
                  { id: "1:1", label: "مربع (1:1)" },
                  { id: "16:9", label: "عرضي (16:9)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAspect(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    aspect === opt.id
                      ? "bg-[#E69D36] text-[#1D221A]"
                      : "bg-white/10 text-[#EAE5DA] hover:bg-white/20"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#A3A89E] hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>إعادة ضبط</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-[#EAE5DA] hover:bg-white/10"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() =>
                onSave(videoSrc, {
                  start: startTime,
                  end: endTime,
                  muted,
                  aspect,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E69D36] px-5 py-2 text-xs font-extrabold text-[#1D221A] hover:bg-[#d48c28]"
            >
              <Check className="h-4 w-4" />
              <span>حفظ التعديلات</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
