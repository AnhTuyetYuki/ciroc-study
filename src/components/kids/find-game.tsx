"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveLevel, recordFind } from "@/app/kids/actions";
import { questionFor, spokenName, type KidCategory, type KidObject } from "@/content/kids";
import { Emoji } from "../emoji";
import { Subtitle } from "./captions";
import { KidPicture } from "./kid-picture";
import { CharacterButton } from "./character";
import { Confetti } from "./confetti";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";
import { useT } from "@/components/ui-lang";

const SIZES = [2, 3, 4, 6];
const ROUNDS = 6;

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Round = { target: KidObject; options: KidObject[] };

function makeRound(all: KidObject[], size: number, avoid?: string): Round {
  const pool = shuffle(all.filter((o) => o.id !== avoid));
  const target = pool[0];
  const options = shuffle([target, ...shuffle(all.filter((o) => o.id !== target.id)).slice(0, size - 1)]);
  return { target, options };
}

/** Trò chơi 1 "… ở đâu?": nhân vật hỏi, bé chạm đúng hình. Bắt đầu 2 hình to, giỏi dần thì nhiều hình hơn. */
export function FindGame({ cat, initialLevel }: { cat: KidCategory; initialLevel: number }) {
  const t = useT();
  const { chars, say, sayPhrase, hasPhrase, setMood, cheer, play, stop } = useKid();
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(Math.min(initialLevel, SIZES.length - 1));
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [asker, setAsker] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const [basket, setBasket] = useState<KidObject[]>([]);
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);
  const missed = useRef(false);
  const streak = useRef({ good: 0, bad: 0 });
  const c = chars[asker % chars.length];

  const ask = useCallback((r: Round, who = c) => say(who, questionFor(cat, r.target)), [cat, c, say]);

  const next = useCallback(
    (lvl: number, prev?: string, who?: number) => {
      const r = makeRound(cat.objects, SIZES[lvl], prev);
      const a = who ?? asker;
      missed.current = false;
      setRound(r);
      setWrong(null);
      setFound(null);
      setTimeout(() => say(chars[a % chars.length], questionFor(cat, r.target)), 350);
    },
    [asker, cat, chars, say],
  );

  useEffect(() => () => stop(), [stop]);

  function start() {
    setStarted(true);
    setN(0);
    setBasket([]);
    setDone(false);
    next(level);
  }

  function pick(o: KidObject) {
    if (!round || found) return;
    if (o.id !== round.target.id) {
      missed.current = true;
      setWrong(o.id);
      play("wrong");
      if (hasPhrase(c, "tryAgain")) {
        setMood(c, "sad", 1200);
        sayPhrase(c, "tryAgain", () => round && ask(round));
      } else setTimeout(() => round && ask(round), 700);
      setTimeout(() => setWrong(null), 600);
      return;
    }
    const first = !missed.current;
    setFound(o.id);
    play("correct");
    if (hasPhrase(c, "great")) setMood(c, "happy");
    setBurst((b) => b + 1);
    void recordFind(o.id, first);

    // Cấp độ: 3 lần đúng ngay → thêm hình; sai 2 lần liên tiếp → bớt hình
    let lvl = level;
    if (first) {
      streak.current = { good: streak.current.good + 1, bad: 0 };
      if (streak.current.good >= 3 && lvl < SIZES.length - 1) lvl++;
    } else {
      streak.current = { good: 0, bad: streak.current.bad + 1 };
      if (streak.current.bad >= 2 && lvl > 0) lvl--;
    }
    if (lvl !== level) {
      streak.current = { good: 0, bad: 0 };
      setLevel(lvl);
      void saveLevel("find", cat.id, lvl);
    }

    const afterGreat = () => {
      setBasket((b) => [...b, o]);
      const count = n + 1;
      setN(count);
      if (count >= ROUNDS) {
        setDone(true);
        play("tada");
        setBurst((b) => b + 1);
        cheer();
        return;
      }
      const a = asker + 1;
      setAsker(a);
      next(lvl, o.id, a);
    };
    if (hasPhrase(c, "great")) sayPhrase(c, "great", afterGreat, spokenName(o));
    else setTimeout(afterGreat, 900);
  }

  const size = round?.options.length ?? 2;
  const grid = size === 3 || size === 6 ? "grid-cols-[repeat(3,auto)]" : "grid-cols-[repeat(2,auto)]";
  const imgW = size <= 2 ? "w-[min(40vw,46dvh)]" : size === 3 ? "w-[min(30vw,40dvh)]" : size === 4 ? "w-[min(42vw,28dvh)]" : "w-[min(30vw,26dvh)]";

  return (
    <div className="flex min-h-dvh flex-col pb-3">
      <Confetti burst={burst} />
      <KidTopBar back={`/kids/${cat.id}`} emoji="🔍">
        <div className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 shadow-sm ring-1 ring-black/5">
          <Emoji e="🧺" className="h-8 w-8 sm:h-10 sm:w-10" />
          {basket.map((b, k) => (
            <KidPicture key={k} item={b} className="fly-to-basket h-7 w-7 sm:h-9 sm:w-9" />
          ))}
          {Array.from({ length: Math.max(0, ROUNDS - basket.length) }, (_, k) => (
            <span key={`e${k}`} className="mx-1 h-3 w-3 rounded-full bg-black/10" />
          ))}
        </div>
      </KidTopBar>

      {!started || done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          {done && <p className="text-5xl">🎉</p>}
          <button
            type="button"
            onClick={start}
            aria-label={done ? t("Chơi lại", "もう一度", "Play again") : t("Bắt đầu", "スタート", "Start")}
            className="float-in flex h-40 w-40 items-center justify-center rounded-full bg-emerald-400 shadow-xl ring-8 ring-white active:scale-95 sm:h-52 sm:w-52"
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
        round && (
          <>
            <div className={`grid flex-1 place-content-center place-items-center gap-3 px-3 sm:gap-5 ${grid}`}>
              {round.options.map((o) => (
                <button
                  key={`${round.target.id}-${o.id}`}
                  type="button"
                  onClick={() => pick(o)}
                  aria-label={o.name.vi}
                  className={`float-in flex aspect-square ${imgW} items-center justify-center rounded-[2.5rem] bg-white shadow-lg ring-8 transition active:scale-95 ${
                    found === o.id ? "scale-110 ring-emerald-400" : found ? "opacity-30 ring-white" : "ring-white"
                  } ${wrong === o.id ? "wiggle-fast ring-rose-300" : ""}`}
                >
                  <KidPicture item={o} className="h-4/5 w-4/5" />
                </button>
              ))}
            </div>
            <Subtitle />
            <div className="flex justify-center pt-1">
              <CharacterButton id={c} size="md" highlight onClick={() => ask(round)} />
            </div>
          </>
        )
      )}
    </div>
  );
}
