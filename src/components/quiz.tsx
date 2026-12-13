"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { saveAnswer } from "@/app/actions";
import { getWord, topicOfWord, type Word } from "@/lib/words";
import { Empty } from "./flashcards";
import { Finish } from "./finish";
import { ProgressBar } from "./progress-bar";
import { speak } from "./speech";

type Kind = "listen" | "picture";
type Question = { word: Word; kind: Kind; options: Word[] };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeQuestion(word: Word): Question {
  // Đáp án nhiễu lấy trong cùng chủ đề (khác hình và khác chữ với đáp án đúng)
  const others = (topicOfWord(word.id)?.words ?? []).filter((w) => w.en !== word.en && w.emoji !== word.emoji);
  return {
    word,
    kind: Math.random() < 0.5 ? "listen" : "picture",
    options: shuffle([word, ...shuffle(others).slice(0, 3)]),
  };
}

/**
 * Trò chơi 2 kiểu câu hỏi (ngẫu nhiên):
 * - listen : nghe từ → chọn hình đúng
 * - picture: nhìn hình → chọn chữ tiếng Anh đúng
 * Câu sai sẽ được hỏi lại ở cuối lượt.
 */
export function Quiz({ profileId, wordIds, backHref, againHref }: {
  profileId: number;
  wordIds: string[];
  backHref: string;
  againHref?: string;
}) {
  const words = useMemo(() => wordIds.map(getWord).filter((w): w is Word => !!w), [wordIds]);
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [retried] = useState(() => new Set<string>());

  // Tạo câu hỏi sau khi hiển thị (dùng Math.random, tránh lệch giữa server và trình duyệt)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setQueue(words.map(makeQuestion)), [words]);

  const q = queue?.[index];
  useEffect(() => {
    if (q?.kind === "listen") speak(q.word.en);
  }, [q]);

  if (words.length === 0) return <Empty backHref={backHref} />;
  if (!queue) return null;
  if (!q) return <Finish correct={firstTry} total={words.length} backHref={backHref} againHref={againHref} />;

  const answered = picked !== null;
  const isRight = picked === q.word.id;

  function pick(w: Word) {
    if (answered || !q) return;
    setPicked(w.id);
    const correct = w.id === q.word.id;
    void saveAnswer(profileId, q.word.id, correct);
    speak(q.word.en);
    if (correct && !retried.has(q.word.id)) setFirstTry((n) => n + 1);
    if (!correct && !retried.has(q.word.id)) {
      retried.add(q.word.id);
      setQueue((qs) => [...qs!, makeQuestion(q.word)]);
    }
  }

  function next() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label="Thoát">✕</Link>
        <div className="flex-1"><ProgressBar value={index} max={queue.length} /></div>
      </div>

      <div key={index} className="card pop text-center">
        {q.kind === "listen" ? (
          <>
            <p className="text-slate-500">Nghe và chọn hình đúng</p>
            <button onClick={() => speak(q.word.en)} className="mt-3 rounded-full bg-sky-100 p-6 text-6xl active:scale-90" aria-label="Nghe lại">
              🔊
            </button>
          </>
        ) : (
          <>
            <p className="text-slate-500">Đây là gì trong tiếng Anh?</p>
            <div className="mt-3 text-8xl">{q.word.emoji}</div>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.options.map((o) => {
          const state = !answered
            ? "bg-white"
            : o.id === q.word.id
              ? "bg-emerald-400 text-white"
              : o.id === picked
                ? "bg-rose-300 text-white shake"
                : "bg-white opacity-40";
          return (
            <button
              key={o.id}
              onClick={() => pick(o)}
              disabled={answered}
              className={`btn min-h-24 ring-1 ring-black/5 ${state} ${q.kind === "listen" ? "text-6xl" : "text-2xl"}`}
            >
              {q.kind === "listen" ? o.emoji : o.en}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="pop space-y-3 text-center">
          <p className={`text-2xl font-extrabold ${isRight ? "text-emerald-600" : "text-rose-500"}`}>
            {isRight ? "Correct! 🎉" : "Oops! 💪"}
          </p>
          <p className="text-lg">
            {q.word.emoji} <b>{q.word.en}</b> = {q.word.vi}
          </p>
          <button onClick={next} autoFocus className="btn w-full bg-amber-400 text-white hover:bg-amber-500">Tiếp theo →</button>
        </div>
      )}
    </div>
  );
}
