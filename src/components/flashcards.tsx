"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveAnswer, saveResult } from "@/app/actions";
import type { Explain, VocabWord } from "@/content/vocab";
import { Finish } from "./finish";
import { wordFor } from "@/content/accent";
import { ExampleText, SpeakExample, SpeakWord, useAccent, WordIpa, WordText } from "./accent";
import { Meaning } from "./meaning";
import { ProgressBar } from "./progress-bar";
import { speak } from "./speech";
import { useT } from "@/components/ui-lang";

/**
 * Thẻ học: xem từ + phiên âm + nghe, chạm để lật xem nghĩa và câu ví dụ, rồi tự đánh giá "Nhớ rồi" / "Chưa nhớ".
 * Thẻ "Chưa nhớ" sẽ quay lại cuối lượt một lần nữa.
 */
export function Flashcards({ words, explain, backHref, againHref, scope }: { words: VocabWord[]; explain: Explain; backHref: string; againHref: string; scope: string }) {
  const t = useT();
  const [queue, setQueue] = useState(words);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [retried] = useState(() => new Set<string>());
  const saved = useRef(false);

  const word = queue[index];
  const { primary } = useAccent();
  useEffect(() => {
    if (word) speak(wordFor(word, primary));
  }, [word, index, primary]);

  const done = words.length > 0 && !word;
  useEffect(() => {
    if (done && !saved.current) {
      saved.current = true;
      void saveResult("cards", scope, words.length, firstTry);
    }
  }, [done, scope, words.length, firstTry]);

  if (words.length === 0) return <Empty backHref={backHref} />;
  if (!word) return <Finish correct={firstTry} total={words.length} backHref={backHref} againHref={againHref} />;

  function answer(known: boolean) {
    void saveAnswer(word.id, known);
    if (known && !retried.has(word.id)) setFirstTry((n) => n + 1);
    if (!known && !retried.has(word.id)) {
      retried.add(word.id);
      setQueue((q) => [...q, word]);
    }
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pt-2">
      <div className="sticky top-12 z-20 -mx-2 flex items-center gap-3 bg-amber-50/95 px-2 py-2 backdrop-blur">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label={t("Thoát", "終了", "Exit")}>
          ✕
        </Link>
        <div className="flex-1">
          <ProgressBar value={index} max={queue.length} />
        </div>
      </div>
      <div
        key={`${word.id}-${index}`}
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setFlipped((f) => !f))}
        className="card pop flex min-h-80 w-full cursor-pointer flex-col items-center justify-center gap-3 text-center"
      >
        {word.emoji && <div className="text-7xl">{word.emoji}</div>}
        <WordText w={word} className="text-4xl font-extrabold" subClassName="text-lg font-semibold text-slate-500" />
        <div className="space-x-2">
          <WordIpa w={word} className="text-lg" />
          {word.pos && <span className="rounded bg-slate-100 px-1.5 text-sm text-slate-500">{word.pos}</span>}
        </div>
        {flipped ? (
          <div className="pop space-y-2">
            <Meaning vi={word.vi} ja={word.ja} explain={explain} className="block text-2xl text-sky-700" sub="text-slate-500 text-lg" />
            {word.example && (
              <div className="space-y-1 text-slate-600">
                <div className="flex items-center justify-center gap-2">
                  <span className="italic">“<ExampleText w={word} />”</span>
                  <SpeakExample w={word} />
                </div>
                <Meaning vi={word.exampleVi} ja={word.exampleJa} explain={explain} className="block text-sm" />
              </div>
            )}
          </div>
        ) : (
          <div className="text-slate-400">{t("Chạm để xem nghĩa", "タップで意味を表示", "Tap to see the meaning")} 👆</div>
        )}
      </div>
      <div className="flex justify-center">
        <SpeakWord w={word} className="text-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn bg-orange-100 py-5 text-orange-700 hover:bg-orange-200">
          😕 {t("Chưa nhớ", "まだ", "Not yet")}
        </button>
        <button onClick={() => answer(true)} className="btn bg-emerald-400 py-5 text-white hover:bg-emerald-500">
          😀 {t("Nhớ rồi", "覚えた", "Got it")}
        </button>
      </div>
    </div>
  );
}

export function Empty({ backHref }: { backHref: string }) {
  const t = useT();
  return (
    <div className="card mx-auto mt-8 max-w-2xl text-center">
      <div className="text-6xl">🎉</div>
      <p className="mt-4 text-xl font-bold">{t("Không có từ nào cần ôn lúc này!", "今は復習する単語がありません！", "Nothing to review right now!")}</p>
      <Link href={backHref} className="btn mt-6 bg-slate-100">
        {t("Quay lại", "戻る", "Back")}
      </Link>
    </div>
  );
}
