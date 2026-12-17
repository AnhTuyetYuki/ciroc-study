"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { KidDisplay } from "@/content/kids";
import { youtubeEmbed } from "@/lib/youtube";
import { chooseDisplay, clearVideo, saveYoutube } from "./actions";

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";
const MAX_MB = 50;

function Status({ state }: { state: { error?: string; ok?: string } | null }) {
  if (state?.error) return <p className="text-rose-600" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-emerald-600" role="status">{state.ok}</p>;
  return null;
}

/** Hiển thị ở màn học: hình / video tải lên / YouTube, và quản lý hai loại video */
export function VideoPicker({ id, video, youtube, display }: { id: string; video: string | null; youtube: string | null; display: KidDisplay }) {
  const router = useRouter();
  const [state, setState] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();
  const [progress, setProgress] = useState<number | null>(null);
  const [link, setLink] = useState(youtube ? `https://youtu.be/${youtube}` : "");
  const fileRef = useRef<HTMLInputElement>(null);
  // chọn xong hiện ngay, không chờ trang tải lại
  const [pick, setPick] = useState<KidDisplay | null>(null);
  const shown = pending && pick ? pick : display;

  const run = (fn: () => Promise<{ error?: string; ok?: string }>) =>
    start(async () => {
      setState(await fn());
      router.refresh();
    });

  function upload(file: File) {
    if (file.size > MAX_MB * 1024 * 1024) {
      setState({ error: `Video quá lớn (${(file.size / 1024 / 1024).toFixed(0)} MB, tối đa ${MAX_MB} MB). Hãy cắt ngắn hoặc giảm chất lượng video.` });
      return;
    }
    setState(null);
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/upload/video?obj=${encodeURIComponent(id)}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      let r: { ok?: string; error?: string } = {};
      try {
        r = JSON.parse(xhr.responseText);
      } catch {
        r = { error: `Tải lên lỗi (${xhr.status}).` };
      }
      setState(r);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    };
    xhr.onerror = () => {
      setProgress(null);
      setState({ error: "Mất kết nối khi tải lên, hãy thử lại." });
    };
    xhr.send(file);
  }

  const options: { v: KidDisplay; label: string; ok: boolean }[] = [
    { v: "image", label: "🖼️ Hình", ok: true },
    { v: "video", label: "🎬 Video tải lên", ok: !!video },
    { v: "youtube", label: "▶️ YouTube", ok: !!youtube },
  ];

  return (
    <div className="space-y-4">
      <fieldset className="space-y-1">
        <legend className="text-sm font-bold">Màn học hiển thị</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o.v} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 ${shown === o.v ? "border-amber-400 bg-amber-50" : "border-amber-100"} ${o.ok ? "cursor-pointer" : "opacity-40"}`}>
              <input
                type="radio"
                name={`display-${id}`}
                checked={shown === o.v}
                disabled={!o.ok || pending}
                onChange={() => {
                  setPick(o.v);
                  run(() => chooseDisplay(id, o.v));
                }}
                className="accent-amber-500"
              />
              {o.label}
            </label>
          ))}
        </div>
        <p className="text-xs text-slate-500">Trò chơi luôn dùng hình. Video chỉ hiện ở màn học (bé xem, vuốt ra ngoài khung video để sang đồ vật khác).</p>
      </fieldset>

      <div className="space-y-2">
        <h3 className="font-bold">🎬 Video tải lên</h3>
        {video ? (
          <div className="space-y-2">
            <video src={`/media/video/${video}`} controls playsInline preload="metadata" className="max-h-64 w-full rounded-xl bg-black" />
            <button type="button" disabled={pending} onClick={() => confirm("Xóa video này?") && run(() => clearVideo(id, "video"))} className="text-sm text-rose-600 underline">
              Xóa video
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Chưa có.</p>
        )}
        <label className="block text-sm">
          {video ? "Thay bằng video khác" : "Chọn video từ máy"} (MP4, WebM, MOV; tối đa {MAX_MB} MB, nên dưới 1–2 phút)
          <input
            ref={fileRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
            disabled={progress !== null}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            className="mt-1 block w-full text-sm"
          />
        </label>
        {progress !== null && (
          <div className="h-3 w-full overflow-hidden rounded-full bg-amber-100" role="progressbar" aria-valuenow={progress}>
            <div className="h-full bg-amber-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="font-bold">▶️ Video YouTube</h3>
        {youtube && (
          <iframe
            src={youtubeEmbed(youtube)}
            title="YouTube"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="aspect-video w-full max-w-xl rounded-xl bg-black"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" className={`${input} min-w-0 flex-1`} />
          <button type="button" disabled={pending || !link.trim()} onClick={() => run(() => saveYoutube(id, link))} className="btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
            Gắn link
          </button>
          {youtube && (
            <button type="button" disabled={pending} onClick={() => run(() => clearVideo(id, "youtube"))} className="text-sm text-rose-600 underline">
              Bỏ link
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">Video YouTube có thể có quảng cáo và cần mạng. Cuối video chỉ gợi ý video cùng kênh.</p>
      </div>

      <Status state={state} />
    </div>
  );
}
