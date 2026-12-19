"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { recordFind } from "@/app/kids/actions";
import { sceneObjects, textFor, type KidCategory, type KidObject } from "@/content/kids";
import { Emoji } from "../emoji";
import { Subtitle } from "./captions";
import { KidPicture } from "./kid-picture";
import { CharacterButton } from "./character";
import { Confetti } from "./confetti";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";
import { useT } from "@/components/ui-lang";

const ROUNDS = 5;

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Round = { target: KidObject; options: KidObject[] };

/** Trò "Bé nói gì nhỉ?": bạn kể một tình huống rồi hỏi, bé chọn câu nói phù hợp. */
export function SayGame({ cat }: { cat: KidCategory }) {
  const t = useT();
  const { chars, say, sayPhrase, hasPhrase, setMood, cheer, play, stop } = useKid();
  const scenes = sceneObjects(cat);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState<Round | null>(null);
  const [queue, setQueue] = useState<KidObject[]>([]);
  const [n, setN] = useState(0);
  const [asker, setAsker] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);
  const missed = useRef(false);
  const c = chars[asker % chars.length];

  /** Kể tình huống rồi hỏi "Bé nói gì nhỉ?" (bỏ qua phần nào để trống) */
  const ask = useCallback(
    (r: Round, who = c) => {
      const question = () => {
        if (hasPhrase(who, "whatSay")) sayPhrase(who, "whatSay");
      };
      const scene = r.target.scene;
      if (!scene || !say(who, scene.text, question)) question();
    },
    [c, hasPhrase, say, sayPhrase],
  );

  const show = useCallback(
    (target: KidObject, a: number) => {
      const others = shuffle(scenes.filter((o) => o.id !== target.id)).slice(0, 2);
      const r = { target, options: shuffle([target, ...others]) };
      missed.current = false;
      setRound(r);
      setWrong(null);
      setFound(null);
      setTimeout(() => ask(r, chars[a % chars.length]), 400);
    },
    [ask, chars, scenes],
  );

  useEffect(() => () => stop(), [stop]);

  function start() {
    const q = shuffle(scenes);
    setStarted(true);
    setDone(false);
    setN(0);
    setQueue(q.slice(1));
    show(q[0], asker);
  }

  function pick(o: KidObject) {
    if (!round || found) return;
    stop();
    if (o.id !== round.target.id) {
      missed.current = true;
      setWrong(o.id);
      play("wrong");
      setTimeout(() => setWrong(null), 600);
      if (hasPhrase(c, "tryAgain")) {
        setMood(c, "sad", 1200);
        sayPhrase(c, "tryAgain", () => ask(round));
      } else setTimeout(() => ask(round), 700);
      return;
    }
    const first = !missed.current;
    setFound(o.id);
    play("correct");
    setBurst((b) => b + 1);
    setMood(c, "happy");
    void recordFind(o.id, first);
    const nextRound = () => {
      const count = n + 1;
      setN(count);
      if (count >= ROUNDS || scenes.length < 2) {
        setDone(true);
        play("tada");
        setBurst((b) => b + 1);
        cheer();
        return;
      }
      const q = queue.length ? queue : shuffle(scenes.filter((x) => x.id !== o.id));
      const a = asker + 1;
      setAsker(a);
      setQueue(q.slice(1));
      show(q[0], a);
    };
    // bạn nói lại câu đúng, rồi khen
    const praise = () => (hasPhrase(c, "great") ? sayPhrase(c, "great", nextRound, o.name) : setTimeout(nextRound, 700));
    if (!say(c, o.name, praise)) praise();
  }

  const label = (o: KidObject) => textFor(c, o.name);

  return (
    <div className="flex min-h-dvh flex-col pb-3">
      <Confetti burst={burst} />
      <KidTopBar back={`/kids/${cat.id}`} emoji="💬">
        <div className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2 shadow-sm ring-1 ring-black/5">
          {Array.from({ length: ROUNDS }, (_, k) => (
            <span key={k} className={`h-4 w-4 rounded-full ${k < n ? "bg-amber-400" : "bg-black/10"}`} />
          ))}
        </div>
      </KidTopBar>

      {!started || done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          {done && <p className="text-5xl">🎉</p>}
          <button
            type="button"
            onClick={start}
            disabled={scenes.length < 2}
            aria-label={done ? t("Chơi lại", "もう一度", "Play again") : t("Bắt đầu", "スタート", "Start")}
            className="float-in flex h-40 w-40 items-center justify-center rounded-full bg-sky-400 shadow-xl ring-8 ring-white active:scale-95 disabled:opacity-40 sm:h-52 sm:w-52"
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
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-3 sm:gap-6">
              <button
                type="button"
                onClick={() => {
                  stop();
                  ask(round);
                }}
                aria-label={t("Nghe lại tình huống", "場面をもう一度聞く", "Hear the situation again")}
                className="float-in flex aspect-square w-[min(44vw,34dvh)] items-center justify-center rounded-[2.5rem] bg-white shadow-lg ring-8 ring-sky-200 active:scale-95"
              >
                {round.target.scene && <Emoji e={round.target.scene.emoji} className="h-4/5 w-4/5" />}
              </button>
              <div className="flex flex-wrap items-stretch justify-center gap-3 sm:gap-5">
                {round.options.map((o) => (
                  <button
                    key={`${round.target.id}-${o.id}`}
                    type="button"
                    onClick={() => pick(o)}
                    aria-label={label(o)}
                    className={`float-in flex w-[min(28vw,22dvh)] flex-col items-center gap-1 rounded-[2rem] bg-white p-2 shadow-lg ring-8 transition active:scale-95 sm:p-3 ${
                      found === o.id ? "scale-110 ring-emerald-400" : found ? "opacity-30 ring-white" : "ring-white"
                    } ${wrong === o.id ? "wiggle-fast ring-rose-300" : ""}`}
                  >
                    <KidPicture item={o} className="aspect-square w-4/5" />
                    <span className="text-center text-sm leading-tight font-bold text-slate-700 sm:text-lg">{label(o)}</span>
                  </button>
                ))}
              </div>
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
