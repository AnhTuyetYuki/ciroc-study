"use client";

import { useEffect, useRef, useState } from "react";
import { saveLevel } from "@/app/kids/actions";
import { spokenName, type KidCategory, type KidObject } from "@/content/kids";
import { Emoji } from "../emoji";
import { Subtitle } from "./captions";
import { KidPicture } from "./kid-picture";
import { CharacterButton } from "./character";
import { Confetti } from "./confetti";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";
import { useT } from "@/components/ui-lang";

const PAIRS = [2, 3, 4, 6];

type Card = { key: number; obj: KidObject };

function deal(all: KidObject[], pairs: number): Card[] {
  const picked = [...all].sort(() => Math.random() - 0.5).slice(0, pairs);
  return [...picked, ...picked]
    .map((obj, i) => ({ key: i, obj, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map(({ key, obj }) => ({ key, obj }));
}

/** Trò chơi 2: lật thẻ tìm đôi. Bắt đầu 2 cặp, xong một ván thì thêm cặp. */
export function MatchGame({ cat, initialLevel }: { cat: KidCategory; initialLevel: number }) {
  const t = useT();
  const { chars, say, sayPhrase, setMood, cheer, play, stop } = useKid();
  const [level, setLevel] = useState(Math.min(initialLevel, PAIRS.length - 1));
  const [cards, setCards] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [burst, setBurst] = useState(0);
  const [turn, setTurn] = useState(0);
  const busy = useRef(false);
  const done = cards !== null && matched.size * 2 === cards.length;

  useEffect(() => () => stop(), [stop]);

  function start(lvl = level) {
    setCards(deal(cat.objects, PAIRS[lvl]));
    setOpen([]);
    setMatched(new Set());
  }

  function flip(k: number) {
    if (!cards || busy.current || open.includes(k) || matched.has(cards[k].obj.id)) return;
    play("flip");
    const c = chars[turn % chars.length];
    const now = [...open, k];
    setOpen(now);
    if (now.length < 2) {
      say(c, spokenName(cards[k].obj));
      return;
    }
    const [a, b] = now.map((x) => cards[x].obj);
    busy.current = true;
    if (a.id === b.id) {
      const m = new Set(matched).add(a.id);
      setTimeout(() => {
        play("correct");
        setMood(c, "happy");
        setMatched(m);
        setOpen([]);
        busy.current = false;
        if (m.size * 2 === cards.length) {
          play("tada");
          setBurst((x) => x + 1);
          cheer();
          const lvl = Math.min(level + 1, PAIRS.length - 1);
          if (lvl !== level) {
            setLevel(lvl);
            void saveLevel("match", cat.id, lvl);
          }
        } else {
          say(c, spokenName(a));
        }
      }, 450);
    } else {
      say(c, spokenName(b));
      setTimeout(() => {
        setOpen([]);
        busy.current = false;
        setTurn((t) => t + 1);
      }, 1300);
    }
  }

  const count = cards?.length ?? 4;
  const cols = count <= 4 ? "grid-cols-[repeat(2,auto)]" : count <= 6 ? "grid-cols-[repeat(3,auto)]" : "grid-cols-[repeat(4,auto)]";
  const w = count <= 4 ? "w-[min(38vw,30dvh)]" : count <= 6 ? "w-[min(28vw,30dvh)]" : count <= 8 ? "w-[min(21vw,28dvh)]" : "w-[min(21vw,19dvh)]";

  return (
    <div className="flex min-h-dvh flex-col pb-3">
      <Confetti burst={burst} />
      <KidTopBar back={`/kids/${cat.id}`} emoji="🃏" />

      {!cards || done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          {done && <p className="text-5xl">🎉</p>}
          <button
            type="button"
            onClick={() => start()}
            aria-label={done ? t("Chơi lại", "もう一度", "Play again") : t("Bắt đầu", "スタート", "Start")}
            className="float-in flex h-40 w-40 items-center justify-center rounded-full bg-sky-400 shadow-xl ring-8 ring-white active:scale-95 sm:h-52 sm:w-52"
          >
            <Emoji e={done ? "🔁" : "▶️"} className="h-24 w-24 sm:h-32 sm:w-32" />
          </button>
          <div className="flex items-end gap-2">
            {chars.map((x) => (
              <CharacterButton key={x} id={x} size="md" onClick={() => sayPhrase(x, "letsPlay")} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className={`grid flex-1 place-content-center place-items-center gap-3 px-3 sm:gap-4 ${cols}`}>
            {cards.map((card, k) => {
              const up = open.includes(k) || matched.has(card.obj.id);
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => flip(k)}
                  aria-label={up ? t(card.obj.name.vi, card.obj.name.ja, card.obj.name.en) : t("Thẻ úp", "裏向きのカード", "Face-down card")}
                  className={`flip-card aspect-[4/5] ${w} ${up ? "is-up" : ""} ${matched.has(card.obj.id) ? "is-matched" : ""}`}
                >
                  <span className="flip-inner">
                    <span className="flip-face flip-back" style={{ background: cat.color }}>
                      <Emoji e="❓" className="h-1/2 w-1/2 opacity-90" />
                    </span>
                    <span className="flip-face flip-front">
                      <KidPicture item={card.obj} className="h-3/4 w-3/4" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <Subtitle />
          <div className="flex justify-center pt-1">
            <CharacterButton id={chars[turn % chars.length]} size="sm" />
          </div>
        </>
      )}
    </div>
  );
}
