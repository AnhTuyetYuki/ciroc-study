"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getKidCategory, spokenName } from "@/content/kids";
import { Emoji } from "../emoji";
import { CharacterButton } from "./character";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";

/** Màn học: mỗi lần một đối tượng gần kín màn hình. Vuốt/mũi tên để đổi, chạm hình nghe tiếng, chạm nhân vật nghe tên. */
export function LearnView({ categoryId }: { categoryId: string }) {
  const cat = getKidCategory(categoryId)!;
  const objects = cat.objects;
  const { chars, say, setMood, stop } = useKid();
  const [i, setI] = useState(0);
  const [bump, setBump] = useState(0);
  const touch = useRef<number | null>(null);
  const o = objects[i];

  const go = useCallback(
    (d: number) => {
      stop();
      setI((x) => (x + d + objects.length) % objects.length);
      setBump((b) => b + 1);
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

  // Chạm hình: con vật/xe kêu tiếng của nó, các đối tượng khác thì nhân vật đầu tiên đọc tên
  function tapImage() {
    setBump((b) => b + 1);
    const c = chars[i % chars.length];
    setMood(c, "happy");
    say(c, o.sound ?? spokenName(o));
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
        className="relative flex flex-1 items-center justify-center px-2"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <button type="button" onClick={() => go(-1)} aria-label="Hình trước" className="absolute left-1 z-10 rounded-full bg-white/70 p-2 shadow active:scale-90 sm:left-4">
          <Emoji e="◀️" className="h-10 w-10 sm:h-14 sm:w-14" />
        </button>
        <button
          key={bump}
          type="button"
          onClick={tapImage}
          aria-label={o.name.vi}
          className="float-in flex aspect-square w-[min(80vw,58dvh)] items-center justify-center rounded-[3rem] bg-white/70 shadow-xl ring-8 ring-white active:scale-95"
          style={{ background: `radial-gradient(circle, white 40%, ${cat.color})` }}
        >
          <Emoji e={o.emoji} className="h-4/5 w-4/5 drop-shadow-lg" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Hình sau" className="absolute right-1 z-10 rounded-full bg-white/70 p-2 shadow active:scale-90 sm:right-4">
          <Emoji e="▶️" className="h-10 w-10 sm:h-14 sm:w-14" />
        </button>
      </div>

      <div className="flex justify-center gap-1.5 py-2" aria-hidden>
        {objects.map((x, k) => (
          <span key={x.id} className={`h-2.5 rounded-full transition-all ${k === i ? "w-6 bg-amber-500" : "w-2.5 bg-black/15"}`} />
        ))}
      </div>

      <div className="flex items-end justify-center gap-2 sm:gap-6">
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
