"use client";

import Link from "next/link";
import { type KidCategory } from "@/content/kids";
import { Emoji } from "../emoji";
import { CharacterButton } from "./character";
import { KidPicture } from "./kid-picture";
import { useKid } from "./kid-context";
import { useT } from "@/components/ui-lang";

export function CategoryGrid({
  categories,
  name,
  avatar,
  stickers,
}: {
  categories: KidCategory[];
  name: string;
  avatar: string;
  stickers: number;
}) {
  const { chars, sayPhrase, setMood } = useKid();
  const t = useT();
  const speaker = chars[0];
  return (
    <div className="mx-auto max-w-5xl px-3 pt-3 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-end">
          {chars.map((c) => (
            <CharacterButton key={c} id={c} size="sm" onClick={() => { if (sayPhrase(c, "hello")) setMood(c, "happy"); }} />
          ))}
          <Link
            href="/kids/start"
            aria-label={t("Đổi bạn học", "友だちを変える", "Change friends")}
            className="mb-8 ml-1 rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90"
          >
            <Emoji e="🔄" className="h-8 w-8 sm:h-10 sm:w-10" />
          </Link>
        </div>
        <Link
          href="/kids/stickers"
          onClick={() => sayPhrase(speaker, "myStickers")}
          className="flex items-center gap-2 rounded-3xl bg-white/80 px-4 py-2 shadow-sm ring-1 ring-black/5 active:scale-95"
          aria-label={`${t("Giỏ nhãn dán của", "シールのかご：", "Sticker basket of")} ${name}: ${stickers}`}
        >
          <span className="text-3xl sm:text-4xl">{avatar}</span>
          <Emoji e="🧺" className="h-10 w-10 sm:h-12 sm:w-12" />
          <span className="text-2xl font-extrabold text-amber-600">{stickers}</span>
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((c, i) => (
          <Link
            key={c.id}
            href={`/kids/${c.id}?hi`}
            className="float-in flex aspect-square flex-col items-center justify-center rounded-[2rem] shadow-md ring-4 ring-white transition active:scale-95"
            style={{ background: c.color, animationDelay: `${i * 40}ms` }}
            aria-label={t(c.name.vi, c.name.ja, c.name.en)}
          >
            <KidPicture item={c} className="wiggle h-3/5 w-3/5" />
          </Link>
        ))}
      </div>
    </div>
  );
}
