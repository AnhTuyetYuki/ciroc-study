"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { addTogether } from "@/app/kids/actions";
import { CHAR_LANG, parentAsk, questionFor, spokenName, togetherObjects, type KidCategory, type KidObject, type Tri } from "@/content/kids";
import type { CharacterId } from "@/lib/kid-settings";
import { useT } from "@/components/ui-lang";
import { Emoji } from "../emoji";
import { Subtitle } from "./captions";
import { CharacterButton } from "./character";
import { Confetti } from "./confetti";
import { KidPicture } from "./kid-picture";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";

/** 10 lượt, bé và bố mẹ xen kẽ (bé trước) */
const TURNS = 10;

type Who = "kid" | "grown";
type Round = { target: KidObject; options: KidObject[] };

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Chọn đề: hình nhiễu không được trùng câu hỏi với hình đúng (ví dụ hai xe cùng kêu "Beep beep") */
function makeRound(all: KidObject[], size: number, key: (o: KidObject) => string, avoid?: string): Round {
  const target = shuffle(all.filter((o) => o.id !== avoid))[0];
  const k = key(target);
  const others = shuffle(all.filter((o) => o.id !== target.id && key(o) !== k)).slice(0, size - 1);
  return { target, options: shuffle([target, ...others]) };
}

const one = (text: string): Tri => ({ en: text, uk: text, vi: text, ja: text });

/**
 * Học cùng con: lượt của bé (2–3 hình to, Mai / Umi hỏi tiếng Việt / tiếng Nhật)
 * xen kẽ lượt của bố mẹ (4–6 hình, Lily / Kevin hỏi câu tiếng Anh đầy đủ hơn). Cả nhà cùng góp vào một giỏ chung.
 */
export function TogetherGame({ cat, kid, grown, basketTotal }: { cat: KidCategory; kid: { name: string; avatar: string }; grown: { name: string; avatar: string }; basketTotal: number }) {
  const t = useT();
  const { chars, say, sayPhrase, hasPhrase, setMood, cheer, play, stop } = useKid();
  const objects = togetherObjects(cat);
  // bé: bạn nói tiếng Việt / tiếng Nhật (nếu bé chọn); bố mẹ: bạn nói tiếng Anh (Lily nếu chưa chọn ai)
  const kidChars: CharacterId[] = chars.filter((c) => CHAR_LANG[c] !== "en").length ? chars.filter((c) => CHAR_LANG[c] !== "en") : chars;
  const grownChars: CharacterId[] = chars.filter((c) => CHAR_LANG[c] === "en").length ? chars.filter((c) => CHAR_LANG[c] === "en") : ["lily"];

  const [phase, setPhase] = useState<"intro" | "turn" | "play" | "done">("intro");
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const [basket, setBasket] = useState<{ o: KidObject; who: Who }[]>([]);
  const [total, setTotal] = useState(basketTotal);
  const [burst, setBurst] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const whoOf = (i: number): Who => (i % 2 === 0 ? "kid" : "grown");
  const askerOf = (i: number): CharacterId => {
    const list = whoOf(i) === "kid" ? kidChars : grownChars;
    return list[Math.floor(i / 2) % list.length];
  };
  const question = useCallback((i: number, o: KidObject): Tri => {
    const c = askerOf(i);
    return whoOf(i) === "kid" ? questionFor(cat, o) : one(parentAsk(c, o, cat.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, chars]);

  const ask = useCallback((i: number, r: Round) => say(askerOf(i), question(i, r.target)), [question, say]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      stop();
      if (timer.current) clearTimeout(timer.current);
    },
    [stop],
  );

  /** Màn "Đến lượt …" rồi ra đề */
  function startTurn(i: number, prev?: string) {
    setTurn(i);
    setPhase("turn");
    setWrong(null);
    setFound(null);
    const who = whoOf(i);
    const size = who === "kid" ? (i < 4 ? 2 : 3) : Math.min(6, objects.length) >= 6 ? 6 : 4;
    const c = askerOf(i);
    const key = (o: KidObject) => (who === "kid" ? spokenName(o).vi + spokenName(o).ja : parentAsk(c, o, cat.id));
    const r = makeRound(objects, Math.min(size, objects.length), key, prev);
    setRound(r);
    timer.current = setTimeout(() => {
      setPhase("play");
      setTimeout(() => ask(i, r), 300);
    }, 1600);
  }

  function begin() {
    setBasket([]);
    startTurn(0);
  }

  function pick(o: KidObject) {
    if (!round || found || phase !== "play") return;
    const c = askerOf(turn);
    if (o.id !== round.target.id) {
      setWrong(o.id);
      play("wrong");
      if (hasPhrase(c, "tryAgain")) {
        setMood(c, "sad", 1200);
        sayPhrase(c, "tryAgain", () => ask(turn, round));
      } else setTimeout(() => ask(turn, round), 700);
      setTimeout(() => setWrong(null), 600);
      return;
    }
    setFound(o.id);
    play("correct");
    setBurst((b) => b + 1);
    if (hasPhrase(c, "great")) setMood(c, "happy");
    const after = () => {
      const next = [...basket, { o, who: whoOf(turn) }];
      setBasket(next);
      if (turn + 1 >= TURNS) {
        setPhase("done");
        play("tada");
        setBurst((b) => b + 1);
        cheer();
        void addTogether(next.length).then(setTotal);
        return;
      }
      startTurn(turn + 1, o.id);
    };
    if (hasPhrase(c, "great")) sayPhrase(c, "great", after, spokenName(o));
    else setTimeout(after, 900);
  }

  const who = whoOf(turn);
  const player = who === "kid" ? kid : grown;
  const size = round?.options.length ?? 2;
  const grid = size === 3 || size === 6 ? "grid-cols-[repeat(3,auto)]" : "grid-cols-[repeat(2,auto)]";
  const imgW = size <= 2 ? "w-[min(40vw,42dvh)]" : size === 3 ? "w-[min(30vw,36dvh)]" : size === 4 ? "w-[min(42vw,26dvh)]" : "w-[min(30vw,24dvh)]";
  const kidCount = basket.filter((b) => b.who === "kid").length;

  return (
    <div className="flex min-h-dvh flex-col pb-3">
      <Confetti burst={burst} />
      <KidTopBar back={`/kids/${cat.id}`} emoji="👨‍👩‍👧">
        <div className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 shadow-sm ring-1 ring-black/5">
          <Emoji e="🧺" className="h-8 w-8 sm:h-10 sm:w-10" />
          {basket.map((b, k) => (
            <KidPicture key={k} item={b.o} className="fly-to-basket h-6 w-6 sm:h-8 sm:w-8" />
          ))}
          {Array.from({ length: Math.max(0, TURNS - basket.length) }, (_, k) => (
            <span key={`e${k}`} className="mx-0.5 h-2.5 w-2.5 rounded-full bg-black/10" />
          ))}
        </div>
      </KidTopBar>

      {phase === "intro" || phase === "done" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center">
          {phase === "done" ? (
            <>
              <p className="text-5xl">🎉</p>
              <p className="text-2xl font-extrabold">
                {kid.avatar} {kidCount} + {grown.avatar} {basket.length - kidCount} = 🧺 {basket.length}
              </p>
            </>
          ) : (
            <p className="flex items-center gap-3 text-6xl">
              <span>{kid.avatar}</span>
              <Emoji e="🤝" className="h-14 w-14" />
              <span>{grown.avatar}</span>
            </p>
          )}
          <p className="rounded-2xl bg-white/80 px-4 py-2 text-lg font-bold shadow-sm">
            🧺 {t("Giỏ chung của cả nhà", "家族みんなのかご", "Family basket")}: {total}
          </p>
          <button
            type="button"
            onClick={begin}
            aria-label={phase === "done" ? t("Chơi lại", "もう一度", "Play again") : t("Bắt đầu", "スタート", "Start")}
            className="float-in flex h-36 w-36 items-center justify-center rounded-full bg-emerald-400 shadow-xl ring-8 ring-white active:scale-95 sm:h-48 sm:w-48"
          >
            <Emoji e={phase === "done" ? "🔁" : "▶️"} className="h-20 w-20 sm:h-28 sm:w-28" />
          </button>
          {phase === "intro" && (
            <p className="max-w-md text-sm text-slate-600">
              {t(
                `Bé và ${grown.name} thay phiên nhau: lượt bé có 2–3 hình, lượt ${grown.name} có nhiều hình hơn và câu hỏi tiếng Anh dài hơn.`,
                `${kid.name}と${grown.name}が交代で遊びます。子どもの番は絵が2〜3枚、${grown.name}の番は絵が多く、英語の質問も長めです。`,
                `${kid.name} and ${grown.name} take turns: the child gets 2–3 pictures, ${grown.name} gets more pictures and a longer English question.`,
              )}
            </p>
          )}
        </div>
      ) : phase === "turn" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div className="float-in flex h-44 w-44 items-center justify-center rounded-full bg-white text-8xl shadow-xl ring-8 ring-amber-300 sm:h-56 sm:w-56 sm:text-9xl">{player.avatar}</div>
          <p className="text-3xl font-extrabold">
            {who === "kid" ? t(`Lượt của ${kid.name}!`, `${kid.name}の番！`, `${kid.name}'s turn!`) : t(`Lượt của ${grown.name}!`, `${grown.name}の番！`, `${grown.name}'s turn!`)}
          </p>
          <p className="text-sm text-slate-500">
            {turn + 1}/{TURNS}
          </p>
        </div>
      ) : (
        round && (
          <>
            <div className="flex justify-center pt-1">
              <span className={`rounded-full px-4 py-1 text-lg font-extrabold shadow-sm ${who === "kid" ? "bg-orange-100 text-orange-700" : "bg-sky-100 text-sky-700"}`}>
                {player.avatar} {player.name} · {turn + 1}/{TURNS}
              </span>
            </div>
            <div className={`grid flex-1 place-content-center place-items-center gap-3 px-3 sm:gap-5 ${grid}`}>
              {round.options.map((o) => (
                <button
                  key={`${turn}-${o.id}`}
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
              <CharacterButton id={askerOf(turn)} size="md" highlight onClick={() => ask(turn, round)} />
            </div>
          </>
        )
      )}
    </div>
  );
}
