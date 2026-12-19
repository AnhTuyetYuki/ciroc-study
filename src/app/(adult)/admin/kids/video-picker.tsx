"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { KidDisplay } from "@/content/kids";
import { youtubeEmbed } from "@/lib/youtube";
import { chooseDisplay, clearVideo, saveYoutube } from "./actions";
import { useT } from "@/components/ui-lang";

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
  const t = useT();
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
      const size = (file.size / 1024 / 1024).toFixed(0);
      setState({ error: t(`Video quá lớn (${size} MB, tối đa ${MAX_MB} MB). Hãy cắt ngắn hoặc giảm chất lượng video.`, `動画が大きすぎます（${size} MB、最大 ${MAX_MB} MB）。短くするか画質を下げてください。`, `The video is too large (${size} MB, max ${MAX_MB} MB). Trim it or lower the quality.`) });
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
        r = { error: `${t("Tải lên lỗi", "アップロードエラー", "Upload error")} (${xhr.status}).` };
      }
      setState(r);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    };
    xhr.onerror = () => {
      setProgress(null);
      setState({ error: t("Mất kết nối khi tải lên, hãy thử lại.", "アップロード中に接続が切れました。もう一度お試しください。", "Connection lost during upload. Please try again.") });
    };
    xhr.send(file);
  }

  const options: { v: KidDisplay; label: string; ok: boolean }[] = [
    { v: "image", label: t("🖼️ Hình", "🖼️ 画像", "🖼️ Picture"), ok: true },
    { v: "video", label: t("🎬 Video tải lên", "🎬 アップロード動画", "🎬 Uploaded video"), ok: !!video },
    { v: "youtube", label: "▶️ YouTube", ok: !!youtube },
  ];

  return (
    <div className="space-y-4">
      <fieldset className="space-y-1">
        <legend className="text-sm font-bold">{t("Màn học hiển thị", "学習画面の表示", "Learning screen shows")}</legend>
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
        <p className="text-xs text-slate-500">{t("Trò chơi luôn dùng hình. Video chỉ hiện ở màn học (bé xem, vuốt ra ngoài khung video để sang đồ vật khác).", "ゲームでは常に画像を使います。動画は学習画面だけに表示されます（動画の外をスワイプすると次のものへ）。", "Games always use the picture. Videos only show on the learning screen (swipe outside the video to move on).")}</p>
      </fieldset>

      <div className="space-y-2">
        <h3 className="font-bold">{t(t("🎬 Video tải lên", "🎬 アップロード動画", "🎬 Uploaded video"), "🎬 アップロード動画", "🎬 Uploaded video")}</h3>
        {video ? (
          <div className="space-y-2">
            <video src={`/media/video/${video}`} controls playsInline preload="metadata" className="max-h-64 w-full rounded-xl bg-black" />
            <button type="button" disabled={pending} onClick={() => confirm(t("Xóa video này?", "この動画を削除しますか？", "Delete this video?")) && run(() => clearVideo(id, "video"))} className="text-sm text-rose-600 underline">
              {t("Xóa video", "動画を削除", "Delete video")}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500">{t("Chưa có.", "まだありません。", "None yet.")}</p>
        )}
        <label className="block text-sm">
          {video ? t("Thay bằng video khác", "別の動画に差し替え", "Replace with another video") : t("Chọn video từ máy", "端末から動画を選ぶ", "Choose a video from device")} (MP4, WebM, MOV; {t(`tối đa ${MAX_MB} MB, nên dưới 1–2 phút`, `最大 ${MAX_MB} MB、1〜2分以内がおすすめ`, `max ${MAX_MB} MB, ideally under 1–2 minutes`)})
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
        <h3 className="font-bold">{t("▶️ Video YouTube", "▶️ YouTube 動画", "▶️ YouTube video")}</h3>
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
            {t("Gắn link", "リンクを設定", "Add link")}
          </button>
          {youtube && (
            <button type="button" disabled={pending} onClick={() => run(() => clearVideo(id, "youtube"))} className="text-sm text-rose-600 underline">
              {t("Bỏ link", "リンクを外す", "Remove link")}
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">{t("Video YouTube có thể có quảng cáo và cần mạng. Cuối video chỉ gợi ý video cùng kênh.", "YouTube 動画には広告が入ることがあり、インターネット接続が必要です。終了後のおすすめは同じチャンネルの動画のみです。", "YouTube videos may have ads and need internet. At the end only videos from the same channel are suggested.")}</p>
      </div>

      <Status state={state} />
    </div>
  );
}
