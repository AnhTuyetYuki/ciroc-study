"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { spokenName, type KidCategory } from "@/content/kids";
import { Emoji } from "../emoji";
import { NameCaptions } from "./captions";
import { youtubeEmbed } from "@/lib/youtube";
import { KidPicture } from "./kid-picture";
import { CharacterButton } from "./character";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";

/**
 * Màn học: mỗi lần một đối tượng gần kín màn hình.
 * Vuốt (ngón tay hoặc kéo chuột) hay phím ← → để đổi hình, nút 🔊 nghe tiếng, chạm nhân vật nghe tên.
 */
export function LearnView({ cat }: { cat: KidCategory }) {
  const objects = cat.objects;
  const { chars, say, setMood, stop } = useKid();
  const [i, setI] = useState(0);
  const [bump, setBump] = useState(0);
  // Vị trí thẻ khi kéo (px) và có chạy hiệu ứng trượt hay không
  const [dx, setDx] = useState(0);
  const [animate, setAnimate] = useState(false);
  const drag = useRef<{ id: number; x: number; t: number } | null>(null);
  const busy = useRef(false);
  const o = objects[i];

  /** Trượt thẻ ra một bên, đổi hình, rồi trượt hình mới vào từ bên kia */
  const go = useCallback(
    (d: number) => {
      if (busy.current) return;
      busy.current = true;
      stop();
      const w = window.innerWidth;
      setAnimate(true);
      setDx(-d * w);
      setTimeout(() => {
        setI((x) => (x + d + objects.length) % objects.length);
        setAnimate(false);
        setDx(d * w * 0.6);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setAnimate(true);
            setDx(0);
            setTimeout(() => (busy.current = false), 220);
          }),
        );
      }, 180);
    },
    [objects.length, stop],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  function onPointerDown(e: React.PointerEvent) {
    if (busy.current || (e.target as HTMLElement).closest("[data-no-drag]")) return;
    drag.current = { id: e.pointerId, x: e.clientX, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setAnimate(false);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x);
  }
  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    const moved = e.clientX - d.x;
    const speed = Math.abs(moved) / Math.max(1, performance.now() - d.t);
    if (Math.abs(moved) > Math.min(90, window.innerWidth * 0.18) || (Math.abs(moved) > 30 && speed > 0.5)) {
      go(moved < 0 ? 1 : -1);
      return;
    }
    setAnimate(true);
    setDx(0);
    if (Math.abs(moved) < 8) setBump((b) => b + 1); // chạm hình: chỉ nảy nhẹ
  }

  // Nút loa: chỉ có khi đối tượng có tiếng kêu
  function playSound() {
    const c = chars[i % chars.length];
    setBump((b) => b + 1);
    setMood(c, "happy");
    if (o.sound) say(c, o.sound);
  }

  return (
    <div className="flex min-h-dvh flex-col pb-4">
      <KidTopBar back="/kids" emoji={cat.emoji}>
        <Link href={`/kids/${cat.id}/find`} aria-label="Trò chơi tìm hình" className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
          <Emoji e="🔍" className="h-10 w-10 sm:h-12 sm:w-12" />
        </Link>
        <Link href={`/kids/${cat.id}/match`} aria-label="Trò chơi lật thẻ" className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
          <Emoji e="🃏" className="h-10 w-10 sm:h-12 sm:w-12" />
        </Link>
      </KidTopBar>

      <div
        className="relative flex flex-1 cursor-grab touch-pan-y items-center justify-center overflow-hidden px-2 select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-roledescription="Vuốt sang trái hoặc phải để đổi hình"
      >
        <div
          className="relative"
          style={{
            transform: `translateX(${dx}px) rotate(${dx * 0.02}deg)`,
            transition: animate ? "transform 200ms ease-out" : "none",
          }}
        >
          {o.display === "video" && o.video ? (
            <div key={o.id} data-no-drag className="w-[min(92vw,80dvh)] overflow-hidden rounded-[2rem] bg-black shadow-xl ring-8 ring-white">
              <video src={`/media/video/${o.video}`} controls playsInline preload="metadata" aria-label={o.name.vi} className="aspect-video w-full" />
            </div>
          ) : o.display === "youtube" && o.youtube ? (
            <div key={o.id} data-no-drag className="w-[min(92vw,80dvh)] overflow-hidden rounded-[2rem] bg-black shadow-xl ring-8 ring-white">
              <iframe
                src={youtubeEmbed(o.youtube)}
                title={o.name.vi}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full"
              />
            </div>
          ) : (
          <div
            role="img"
            aria-label={o.name.vi}
            className="flex aspect-square w-[min(80vw,50dvh)] items-center justify-center rounded-[3rem] shadow-xl ring-8 ring-white"
            style={{ background: `radial-gradient(circle, white 40%, ${cat.color})` }}
          >
            <span key={bump} className={`flex h-4/5 w-4/5 items-center justify-center ${bump ? "pop" : ""}`}>
              <KidPicture item={o} className="pointer-events-none h-full w-full drop-shadow-lg" />
            </span>
          </div>
          )}
          {o.sound && <button
            type="button"
            data-no-drag
            onClick={playSound}
            aria-label="Nghe tiếng kêu"
            className="absolute -right-3 -bottom-3 flex h-20 w-20 items-center justify-center rounded-full bg-amber-400 shadow-lg ring-4 ring-white active:scale-90 sm:h-24 sm:w-24"
          >
            <Emoji e="🔊" className="pointer-events-none h-11 w-11 sm:h-14 sm:w-14" />
          </button>}
        </div>
      </div>

      <div className="flex justify-center gap-1.5 py-2" aria-hidden>
        {objects.map((x, k) => (
          <span key={x.id} className={`h-2.5 rounded-full transition-all ${k === i ? "w-6 bg-amber-500" : "w-2.5 bg-black/15"}`} />
        ))}
      </div>

      <NameCaptions name={o.name} />

      <div className="flex items-end justify-center gap-2 pt-1 sm:gap-6">
        {chars.map((c) => (
          <CharacterButton
            key={c}
            id={c}
            size={chars.length === 1 ? "lg" : "md"}
            onClick={() => {
              setMood(c, "happy");
              say(c, spokenName(o));
            }}
          />
        ))}
      </div>
    </div>
  );
}
