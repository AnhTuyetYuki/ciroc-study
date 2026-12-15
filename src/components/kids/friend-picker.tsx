"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveCharacters } from "@/app/kids/actions";
import { PHRASES } from "@/content/kids";
import { CHARACTER_IDS, toggleCharacter, type CharacterId } from "@/lib/kid-settings";
import { Emoji } from "../emoji";
import { CHARACTER_INFO, CharacterArt } from "./character-art";
import { useKid } from "./kid-context";

const LETS_GO = { en: "Let's go!", vi: "Đi thôi!", ja: "いこう！" };

/** Chọn bạn học: chạm vào bạn nào thì bạn đó chào và được chọn / bỏ chọn. Luôn giữ ít nhất 1 bạn. */
export function FriendPicker() {
  const router = useRouter();
  const { chars, say, setMood, talking, mood } = useKid();
  const [picked, setPicked] = useState<CharacterId[]>(chars);
  const [pending, start] = useTransition();

  function tap(c: CharacterId) {
    const next = toggleCharacter(picked, c);
    setPicked(next);
    if (next.includes(c)) {
      setMood(c, "happy");
      say(c, PHRASES.hello);
    }
  }

  function go() {
    const first = picked[0];
    setMood(first, "happy");
    say(first, LETS_GO);
    start(async () => {
      await saveCharacters(picked);
      router.replace("/kids");
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-3 py-6">
      <p className="sr-only">Chọn bạn học cùng bé</p>
      <div className="grid w-full max-w-4xl grid-cols-3 gap-3 sm:gap-6">
        {CHARACTER_IDS.map((c) => {
          const on = picked.includes(c);
          const info = CHARACTER_INFO[c];
          const cls = [talking === c ? "is-talking" : "", mood[c] === "happy" ? "is-happy" : ""].join(" ");
          return (
            <button
              key={c}
              type="button"
              onClick={() => tap(c)}
              aria-pressed={on}
              aria-label={`${info.name} (${info.label})`}
              className={`float-in relative flex flex-col items-center rounded-[2.5rem] px-2 pt-4 pb-3 shadow-lg ring-8 transition active:scale-95 ${
                on ? "bg-white ring-amber-300" : "bg-white/50 ring-white/60 opacity-60 grayscale-[60%]"
              }`}
            >
              {on && <Emoji e="✅" className="absolute top-2 right-2 h-9 w-9 sm:h-12 sm:w-12" />}
              <CharacterArt id={c} className={`h-[min(38vw,46dvh)] w-auto ${cls}`} />
              <span className="mt-2 rounded-full px-4 py-1 text-xl font-extrabold text-white sm:text-2xl" style={{ background: info.color }}>
                {info.name}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={go}
        disabled={pending}
        aria-label="Bắt đầu học"
        className="flex h-28 w-28 items-center justify-center rounded-full bg-emerald-400 shadow-xl ring-8 ring-white active:scale-95 disabled:opacity-60 sm:h-36 sm:w-36"
      >
        <Emoji e="▶️" className="h-16 w-16 sm:h-20 sm:w-20" />
      </button>
    </div>
  );
}
