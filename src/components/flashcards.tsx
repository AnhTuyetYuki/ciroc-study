"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { saveAnswer } from "@/app/actions";
import { getWord, type Word } from "@/lib/words";
import { Finish } from "./finish";
import { ProgressBar } from "./progress-bar";
import { SpeakButton } from "./speak-button";
import { speak } from "./speech";

/**
 * Thẻ học: xem hình + nghe từ, chạm để lật xem nghĩa, rồi tự đánh giá "Nhớ rồi" / "Chưa nhớ".
 * Thẻ "Chưa nhớ" sẽ quay lại cuối lượt một lần nữa.
 */
export function Flashcards({ profileId, wordIds, backHref, againHref }: {
  profileId: number;
  wordIds: string[];
  backHref: string;
  againHref: string;
}) {
  const initial = useMemo(() => wordIds.map(getWord).filter((w): w is Word => !!w), [wordIds]);
  const [queue, setQueue] = useState(initial);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [retried] = useState(() => new Set<string>());

  const word = queue[index];
  useEffect(() => {
    if (word) speak(word.en);
  }, [word, index]);

  if (initial.length === 0) return <Empty backHref={backHref} />;
  if (!word) return <Finish correct={firstTry} total={initial.length} backHref={backHref} againHref={againHref} />;

  function answer(known: boolean) {
    void saveAnswer(profileId, word.id, known);
    if (known && !retried.has(word.id)) setFirstTry((n) => n + 1);
    if (!known && !retried.has(word.id)) {
      retried.add(word.id);
      setQueue((q) => [...q, word]);
    }
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label="Thoát">✕</Link>
        <div className="flex-1"><ProgressBar value={index} max={queue.length} /></div>
      </div>
      <button
        key={`${word.id}-${index}`}
        onClick={() => setFlipped((f) => !f)}
        className="card pop flex min-h-80 w-full flex-col items-center justify-center gap-3 text-center"
      >
        <div className="text-8xl">{word.emoji}</div>
        <div className="text-4xl font-extrabold">{word.en}</div>
        {flipped ? (
          <div className="pop space-y-2">
            <div className="text-2xl text-sky-700">{word.vi}</div>
            <div className="text-lg text-slate-500">{word.ja}</div>
            {word.example && (
              <div className="flex items-center justify-center gap-2 text-slate-600">
                <span className="italic">“{word.example}”</span>
                <SpeakButton text={word.example} rate={0.8} className="text-base" />
              </div>
            )}
          </div>
        ) : (
          <div className="text-slate-400">Chạm để xem nghĩa 👆</div>
        )}
      </button>
      <div className="flex justify-center">
        <SpeakButton text={word.en} label="🔊 Nghe lại" className="text-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn bg-orange-100 py-5 text-orange-700 hover:bg-orange-200">😕 Chưa nhớ</button>
        <button onClick={() => answer(true)} className="btn bg-emerald-400 py-5 text-white hover:bg-emerald-500">😀 Nhớ rồi</button>
      </div>
    </div>
  );
}

export function Empty({ backHref }: { backHref: string }) {
  return (
    <div className="card mt-8 text-center">
      <div className="text-6xl">🎉</div>
      <p className="mt-4 text-xl font-bold">Không có từ nào cần ôn lúc này!</p>
      <Link href={backHref} className="btn mt-6 bg-slate-100">Quay lại</Link>
    </div>
  );
}
