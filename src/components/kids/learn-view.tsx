"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { spokenName, sceneObjects, togetherObjects, textFor, type KidCategory } from "@/content/kids";
import { Emoji } from "../emoji";
import { NameCaptions } from "./captions";
import { youtubeEmbed } from "@/lib/youtube";
import { KidPicture } from "./kid-picture";
import { CharacterButton } from "./character";
import { CHARACTER_INFO, CharacterArt } from "./character-art";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";
import { useT } from "@/components/ui-lang";

/**
 * Màn học: mỗi lần một đối tượng gần kín màn hình.
 * Vuốt (ngón tay hoặc kéo chuột) hay phím ← → để đổi hình, nút 🔊 nghe tiếng, chạm nhân vật nghe tên.
 */
export function LearnView({ cat, intro: withIntro = false }: { cat: KidCategory; intro?: boolean }) {
  const [intro, setIntro] = useState(withIntro);
  if (intro) return <CategoryIntro cat={cat} onDone={() => setIntro(false)} />;
  return <LearnObjects cat={cat} />;
}

/**
 * Màn mở đầu danh mục: hình và tên danh mục cỡ lớn.
 * Các bạn lần lượt đọc tên danh mục (theo thứ tự hiển thị, mỗi bạn một lần, có cử động khi nói),
 * nói xong 2 giây thì tự sang phần học. Bạn nào không có tên bằng ngôn ngữ của mình thì bỏ qua.
 */
function CategoryIntro({ cat, onDone }: { cat: KidCategory; onDone: () => void }) {
  const { chars, say, setMood, stop } = useKid();
  const t = useT();
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = (k: number) => {
      if (cancelled) return;
      if (k >= chars.length) {
        timer = setTimeout(() => !cancelled && done.current(), 2000);
        return;
      }
      const c = chars[k];
      // Chờ tối đa 8 giây mỗi bạn, phòng khi trình duyệt không báo đã đọc xong
      let moved = false;
      const go = () => {
        if (moved) return;
        moved = true;
        clearTimeout(timer);
        next(k + 1);
      };
      if (say(c, cat.name, go)) {
        setMood(c, "happy", 1800);
        timer = setTimeout(go, 8000);
      }
    };
    // Chờ một chút cho màn hiện ra rồi mới bắt đầu nói
    timer = setTimeout(() => next(0), 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop();
    };
  }, [cat, chars, say, setMood, stop]);

  return (
    <div className="flex min-h-dvh flex-col pb-4">
      <KidTopBar back="/kids" emoji={cat.emoji} />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-3 sm:gap-6">
        <h1 lang="en" className="float-in text-center text-6xl font-extrabold tracking-tight text-slate-800 drop-shadow-sm sm:text-8xl">
          {cat.name.en}
        </h1>
        <div
          role="img"
          aria-label={t(cat.name.vi, cat.name.ja, cat.name.en)}
          className="float-in flex aspect-square w-[min(72vw,42dvh)] items-center justify-center rounded-[3rem] shadow-xl ring-8 ring-white"
          style={{ background: cat.color }}
        >
          <KidPicture item={cat} className="wiggle h-4/5 w-4/5 drop-shadow-lg" />
        </div>
        <NameCaptions name={cat.name} />
      </div>
      <div className="flex items-end justify-center gap-2 pt-1 sm:gap-6">
        {chars.map((c) => (
          <CharacterButton key={c} id={c} size={chars.length === 1 ? "lg" : "md"} />
        ))}
      </div>
    </div>
  );
}

function LearnObjects({ cat }: { cat: KidCategory }) {
  const objects = cat.objects;
  const { chars, say, setMood, stop } = useKid();
  const t = useT();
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

  // Nút tiếng kêu theo từng bạn: chỉ hiện bạn có tiếng kêu bằng ngôn ngữ của mình
  const sounders = chars.filter((c) => textFor(c, o.sound).trim());
  function playSound(c: (typeof chars)[number]) {
    stop();
    setBump((b) => b + 1);
    setMood(c, "happy");
    if (o.sound) say(c, o.sound);
  }
  const narrow = sounders.length > 0;
  const sceneCount = sceneObjects(cat).length;
  const togetherCount = togetherObjects(cat).length;

  return (
    <div className="flex min-h-dvh flex-col pb-4">
      <KidTopBar back="/kids" emoji={cat.emoji}>
        {sceneCount >= 2 && (
          <Link href={`/kids/${cat.id}/say`} aria-label={t("Trò chơi Bé nói gì nhỉ?", "なんて いうの？ゲーム", "What do you say? game")} className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
            <Emoji e="💬" className="h-10 w-10 sm:h-12 sm:w-12" />
          </Link>
        )}
        {/* danh mục mà mọi đồ vật đều là câu nói (chào hỏi) thì thay trò tìm hình bằng 💬 */}
        {sceneCount < cat.objects.length && (
          <Link href={`/kids/${cat.id}/find`} aria-label={t("Trò chơi tìm hình", "さがすゲーム", "Find game")} className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
            <Emoji e="🔍" className="h-10 w-10 sm:h-12 sm:w-12" />
          </Link>
        )}
        {togetherCount >= 3 && (
          <Link href={`/kids/${cat.id}/together`} aria-label={t("Học cùng con", "親子であそぼう", "Play together")} className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
            <Emoji e="👨‍👩‍👧" className="h-10 w-10 sm:h-12 sm:w-12" />
          </Link>
        )}
        <Link href={`/kids/${cat.id}/match`} aria-label={t("Trò chơi lật thẻ", "カードめくりゲーム", "Memory game")} className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
          <Emoji e="🃏" className="h-10 w-10 sm:h-12 sm:w-12" />
        </Link>
      </KidTopBar>

      <div
        className="relative flex flex-1 cursor-grab touch-pan-y items-center justify-center overflow-hidden px-2 select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-roledescription={t("Vuốt sang trái hoặc phải để đổi hình", "左右にスワイプして切り替え", "Swipe left or right to change")}
      >
        <div
          className="relative flex items-center gap-2 sm:gap-4"
          style={{
            transform: `translateX(${dx}px) rotate(${dx * 0.02}deg)`,
            transition: animate ? "transform 200ms ease-out" : "none",
          }}
        >
          {o.display === "video" && o.video ? (
            <div key={o.id} data-no-drag className={`${narrow ? "w-[min(74vw,70dvh)]" : "w-[min(92vw,80dvh)]"} overflow-hidden rounded-[2rem] bg-black shadow-xl ring-8 ring-white`}>
              <video src={`/media/video/${o.video}`} controls playsInline preload="metadata" aria-label={o.name.vi} className="aspect-video w-full" />
            </div>
          ) : o.display === "youtube" && o.youtube ? (
            <div key={o.id} data-no-drag className={`${narrow ? "w-[min(74vw,70dvh)]" : "w-[min(92vw,80dvh)]"} overflow-hidden rounded-[2rem] bg-black shadow-xl ring-8 ring-white`}>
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
            className={`flex aspect-square ${narrow ? "w-[min(66vw,50dvh)]" : "w-[min(80vw,50dvh)]"} items-center justify-center rounded-[3rem] shadow-xl ring-8 ring-white`}
            style={{ background: `radial-gradient(circle, white 40%, ${cat.color})` }}
          >
            <span key={bump} className={`flex h-4/5 w-4/5 items-center justify-center ${bump ? "pop" : ""}`}>
              <KidPicture item={o} className="pointer-events-none h-full w-full drop-shadow-lg" />
            </span>
          </div>
          )}
          {narrow && (
            <div className="flex flex-col gap-2 sm:gap-3">
              {sounders.map((c) => {
                const info = CHARACTER_INFO[c];
                return (
                  <button
                    key={c}
                    type="button"
                    data-no-drag
                    onClick={() => playSound(c)}
                    aria-label={`${info.name}: ${t("nghe tiếng kêu", "鳴き声を聞く", "hear the sound")}`}
                    className="relative flex h-16 w-16 items-end justify-center overflow-hidden rounded-full bg-white shadow-lg ring-4 active:scale-90 sm:h-24 sm:w-24"
                    style={{ ["--tw-ring-color" as string]: info.color }}
                  >
                    <CharacterArt id={c} className="pointer-events-none h-[115%] w-auto translate-y-[18%]" />
                    <span className="absolute -right-0.5 -bottom-0.5 grid h-7 w-7 place-items-center rounded-full bg-amber-400 ring-2 ring-white sm:h-9 sm:w-9">
                      <Emoji e="🔊" className="pointer-events-none h-4 w-4 sm:h-6 sm:w-6" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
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
