"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { savePractice, saveResult } from "@/app/actions";
import type { IpaPair } from "@/content/vocab";
import { Finish } from "./finish";
import { Ipa } from "./meaning";
import { ProgressBar } from "./progress-bar";
import { speak } from "./speech";
import { useT } from "@/components/ui-lang";

const ROUNDS = 10;
type Round = { pair: IpaPair; answer: "a" | "b" };

/** Nghe một từ trong cặp dễ nhầm (ship / sheep…) và chọn đúng từ đã nghe */
export function PairsPractice({ pairs, title, scope, backHref, againHref }: { pairs: IpaPair[]; title: string; scope: string; backHref: string; againHref: string }) {
  const tr = useT();
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<"a" | "b" | null>(null);
  const [score, setScore] = useState(0);
  const saved = useRef(false);

  useEffect(() => {
    const n = Math.min(ROUNDS, Math.max(pairs.length * 2, 1));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRounds(Array.from({ length: pairs.length ? n : 0 }, () => ({ pair: pairs[Math.floor(Math.random() * pairs.length)], answer: Math.random() < 0.5 ? "a" : "b" })));
  }, [pairs]);

  const r = rounds?.[i];
  useEffect(() => {
    if (r) speak(r.pair[r.answer], 0.8);
  }, [r]);

  const done = !!rounds && rounds.length > 0 && !r;
  useEffect(() => {
    if (done && !saved.current) {
      saved.current = true;
      void saveResult("pairs", scope, rounds!.length, score);
    }
  }, [done, rounds, scope, score]);

  if (!rounds) return null;
  if (!rounds.length)
    return (
      <div className="card mx-auto mt-6 max-w-2xl text-center">
        <p>{tr("Chưa có cặp từ nào.", "単語ペアがまだありません。", "No minimal pairs yet.")}</p>
        <Link href={backHref} className="btn mt-4 bg-slate-100">
          {tr("Quay lại", "戻る", "Back")}
        </Link>
      </div>
    );
  if (!r) return <Finish correct={score} total={rounds.length} backHref={backHref} againHref={againHref} />;

  function pick(x: "a" | "b") {
    if (picked || !r) return;
    setPicked(x);
    if (x === r.answer) setScore((s) => s + 1);
    void savePractice();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pt-2">
      <div className="sticky top-12 z-20 -mx-2 flex items-center gap-3 bg-amber-50/95 px-2 py-2 backdrop-blur">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label={tr("Thoát", "終了", "Exit")}>
          ✕
        </Link>
        <div className="flex-1">
          <ProgressBar value={i} max={rounds.length} />
        </div>
        <span className="font-mono text-sm text-slate-400">{title}</span>
      </div>
      <div key={i} className="card pop space-y-3 text-center">
        <p className="text-slate-500">{tr("Bạn nghe thấy từ nào?", "どちらが聞こえた？", "Which word did you hear?")}</p>
        <button onClick={() => speak(r.pair[r.answer], 0.8)} className="rounded-full bg-sky-100 p-6 text-6xl active:scale-90" aria-label={tr("Nghe lại", "もう一度聞く", "Listen again")}>
          🔊
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((x) => {
          const word = r.pair[x];
          const ipa = x === "a" ? r.pair.aIpa : r.pair.bIpa;
          const state = !picked ? "bg-white" : x === r.answer ? "bg-emerald-400 text-white" : x === picked ? "bg-rose-300 text-white shake" : "bg-white opacity-40";
          return (
            <button key={x} onClick={() => pick(x)} disabled={!!picked} className={`btn min-h-24 flex-col ring-1 ring-black/5 ${state}`}>
              <span className="text-3xl">{word}</span>
              {picked && <Ipa ipa={ipa} className={x === r.answer ? "text-white" : ""} />}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="pop space-y-3 text-center">
          <p className={`text-2xl font-extrabold ${picked === r.answer ? "text-emerald-600" : "text-rose-500"}`}>{picked === r.answer ? "Correct! 🎉" : "Oops! 💪"}</p>
          <div className="flex justify-center gap-2">
            <button onClick={() => speak(r.pair.a, 0.8)} className="btn bg-sky-100 px-4 py-2 text-base">
              🔊 {r.pair.a}
            </button>
            <button onClick={() => speak(r.pair.b, 0.8)} className="btn bg-sky-100 px-4 py-2 text-base">
              🔊 {r.pair.b}
            </button>
          </div>
          <button
            onClick={() => {
              setPicked(null);
              setI((n) => n + 1);
            }}
            autoFocus
            className="btn w-full bg-amber-400 text-white hover:bg-amber-500"
          >
            {tr("Tiếp theo", "次へ", "Next")} →
          </button>
        </div>
      )}
    </div>
  );
}
