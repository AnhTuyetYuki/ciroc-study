"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { saveAnswer, saveResult } from "@/app/actions";
import { sameAnswer, showJa, showVi, type Explain, type VocabWord } from "@/content/vocab";
import { exampleFor, ipaFor, wordFor, type Variety } from "@/content/accent";
import { useAccent } from "./accent";
import { Empty } from "./flashcards";
import { Finish } from "./finish";
import { Ipa, Meaning } from "./meaning";
import { ProgressBar } from "./progress-bar";
import { speak } from "./speech";
import { useT } from "@/components/ui-lang";

/**
 * Trắc nghiệm, mỗi câu một dạng (ngẫu nhiên trong các dạng làm được với từ đó):
 * - listen : nghe → chọn từ đúng
 * - meaning: nhìn nghĩa → chọn từ tiếng Anh
 * - reverse: nhìn từ tiếng Anh → chọn nghĩa
 * - ipa    : chọn phiên âm đúng của từ
 * - type   : nghe → gõ lại từ
 * Câu sai được hỏi lại một lần ở cuối lượt.
 */
type Kind = "listen" | "meaning" | "reverse" | "ipa" | "type";
/** Từ theo giọng chính (en, ipa, câu ví dụ); alt: cách viết của giọng kia (gõ cách nào cũng đúng) */
type QWord = VocabWord & { alt?: string };
type Question = { word: QWord; kind: Kind; options: QWord[] };

function view(w: VocabWord, v: Variety): QWord {
  const other = wordFor(w, v === "uk" ? "us" : "uk");
  const en = wordFor(w, v);
  return { ...w, en, ipa: ipaFor(w, v), example: exampleFor(w, v), alt: other !== en ? other : undefined };
}

const PROMPT: Record<Kind, [string, string, string]> = {
  listen: ["Nghe và chọn từ đúng", "聞いて正しい単語を選ぼう", "Listen and choose the word"],
  meaning: ["Từ tiếng Anh nào có nghĩa này?", "この意味の英単語はどれ？", "Which English word means this?"],
  reverse: ["Từ này nghĩa là gì?", "この単語の意味は？", "What does this word mean?"],
  ipa: ["Chọn phiên âm đúng", "正しい発音記号を選ぼう", "Choose the correct phonetics"],
  type: ["Nghe và gõ lại từ", "聞いて単語を入力しよう", "Listen and type the word"],
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const meaningOf = (w: VocabWord, e: Explain) => [showVi(e) ? w.vi : "", showJa(e) ? w.ja : ""].filter(Boolean).join(" · ");

function makeQuestion(word: VocabWord, pool: VocabWord[], explain: Explain): Question {
  const others = (key: (w: VocabWord) => string) => {
    const seen = new Set([key(word)]);
    return shuffle(pool).filter((w) => {
      const k = key(w);
      if (!k || seen.has(k) || w.en.toLowerCase() === word.en.toLowerCase()) return false;
      seen.add(k);
      return true;
    });
  };
  const byWord = others((w) => w.en.toLowerCase());
  const byMeaning = others((w) => meaningOf(w, explain));
  const byIpa = others((w) => w.ipa ?? "");
  const kinds: Kind[] = [];
  if (byWord.length >= 3) kinds.push("listen", "meaning");
  if (byMeaning.length >= 3) kinds.push("reverse");
  if (word.ipa && byIpa.length >= 3) kinds.push("ipa");
  if (word.en.length <= 24) kinds.push("type");
  const kind = kinds.length ? kinds[Math.floor(Math.random() * kinds.length)] : "type";
  const src = kind === "ipa" ? byIpa : kind === "reverse" ? byMeaning : byWord;
  return { word, kind, options: kind === "type" ? [] : shuffle([word, ...src.slice(0, 3)]) };
}

export function Quiz({
  words,
  pool,
  explain,
  backHref,
  againHref,
  kind = "quiz",
  scope,
}: {
  words: VocabWord[];
  pool: VocabWord[];
  explain: Explain;
  backHref: string;
  againHref?: string;
  kind?: "quiz" | "review";
  scope: string;
}) {
  const { primary } = useAccent();
  const vw = useMemo(() => words.map((w) => view(w, primary)), [words, primary]);
  const vp = useMemo(() => pool.map((w) => view(w, primary)), [pool, primary]);
  const tr = useT();
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [firstTry, setFirstTry] = useState(0);
  const [retried] = useState(() => new Set<string>());
  const saved = useRef(false);

  // Tạo câu hỏi sau khi hiển thị (dùng Math.random, tránh lệch giữa server và trình duyệt)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setQueue(vw.map((w) => makeQuestion(w, vp, explain))), [vw, vp, explain]);

  const q = queue?.[index];
  useEffect(() => {
    if (q?.kind === "listen" || q?.kind === "type") speak(q.word.en);
  }, [q]);

  const done = !!queue && !q && words.length > 0;
  useEffect(() => {
    if (done && !saved.current) {
      saved.current = true;
      void saveResult(kind, scope, words.length, firstTry);
    }
  }, [done, kind, scope, words.length, firstTry]);

  if (words.length === 0) return <Empty backHref={backHref} />;
  if (!queue) return null;
  if (!q) return <Finish correct={firstTry} total={words.length} backHref={backHref} againHref={againHref} />;

  const answered = picked !== null;
  const typedOk = (t: string) => sameAnswer(t, q.word.en) || (!!q.word.alt && sameAnswer(t, q.word.alt));
  const isRight = q.kind === "type" ? typedOk(picked ?? "") : picked === q.word.id;

  function answer(value: string, correct: boolean) {
    if (answered || !q) return;
    setPicked(value);
    void saveAnswer(q.word.id, correct);
    speak(q.word.en);
    if (correct && !retried.has(q.word.id)) setFirstTry((n) => n + 1);
    if (!correct && !retried.has(q.word.id)) {
      retried.add(q.word.id);
      setQueue((qs) => [...qs!, makeQuestion(q.word, vp, explain)]);
    }
  }

  function next() {
    setPicked(null);
    setTyped("");
    setIndex((i) => i + 1);
  }

  const label = (o: VocabWord) => (q.kind === "ipa" ? `/${o.ipa}/` : q.kind === "reverse" ? meaningOf(o, explain) : o.en);

  return (
    <div className="mx-auto max-w-2xl space-y-5 pt-2">
      <div className="sticky top-12 z-20 -mx-2 flex items-center gap-3 bg-amber-50/95 px-2 py-2 backdrop-blur">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label={tr("Thoát", "終了", "Exit")}>
          ✕
        </Link>
        <div className="flex-1">
          <ProgressBar value={index} max={queue.length} />
        </div>
      </div>

      <div key={index} className="card pop space-y-3 text-center">
        <p className="text-slate-500">{tr(...PROMPT[q.kind])}</p>
        {(q.kind === "listen" || q.kind === "type") && (
          <button onClick={() => speak(q.word.en)} className="rounded-full bg-sky-100 p-6 text-6xl active:scale-90" aria-label={tr("Nghe lại", "もう一度聞く", "Listen again")}>
            🔊
          </button>
        )}
        {q.kind === "meaning" && (
          <div className="space-y-1">
            {q.word.emoji && <div className="text-6xl">{q.word.emoji}</div>}
            <Meaning vi={q.word.vi} ja={q.word.ja} explain={explain} className="block text-2xl font-bold" sub="text-slate-500 font-normal" />
          </div>
        )}
        {(q.kind === "reverse" || q.kind === "ipa") && (
          <div className="flex items-center justify-center gap-2">
            <span className="text-4xl font-extrabold">{q.word.en}</span>
            <button onClick={() => speak(q.word.en)} className="rounded-full bg-sky-100 px-3 py-2 text-xl" aria-label={tr("Nghe", "聞く", "Listen")}>
              🔊
            </button>
          </div>
        )}
      </div>

      {q.kind === "type" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim()) answer(typed, typedOk(typed));
          }}
          className="flex gap-2"
        >
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={answered}
            autoFocus
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label={tr("Gõ từ bạn nghe được", "聞こえた単語を入力", "Type the word you hear")}
            className={`min-w-0 flex-1 rounded-2xl border-2 px-4 py-3 text-2xl outline-none ${
              !answered ? "border-amber-200 focus:border-amber-400" : isRight ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"
            }`}
          />
          {!answered && (
            <button className="btn bg-amber-400 px-5 text-white hover:bg-amber-500" disabled={!typed.trim()}>
              OK
            </button>
          )}
        </form>
      ) : (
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
                onClick={() => answer(o.id, o.id === q.word.id)}
                disabled={answered}
                className={`btn min-h-20 px-2 ring-1 ring-black/5 ${state} ${q.kind === "reverse" ? "text-base" : q.kind === "ipa" ? "font-mono text-xl" : "text-2xl"}`}
              >
                {label(o)}
              </button>
            );
          })}
        </div>
      )}

      {answered && (
        <div className="pop space-y-3 text-center">
          <p className={`text-2xl font-extrabold ${isRight ? "text-emerald-600" : "text-rose-500"}`}>{isRight ? "Correct! 🎉" : "Oops! 💪"}</p>
          <div className="card space-y-1 py-3 text-lg">
            <div>
              {q.word.emoji} <b>{q.word.en}</b> <Ipa ipa={q.word.ipa} className="text-base" />
            </div>
            <Meaning vi={q.word.vi} ja={q.word.ja} explain={explain} className="block" />
            {q.word.example && <div className="text-base text-slate-600 italic">“{q.word.example}”</div>}
          </div>
          <button onClick={next} autoFocus className="btn w-full bg-amber-400 text-white hover:bg-amber-500">
            {tr("Tiếp theo", "次へ", "Next")} →
          </button>
        </div>
      )}
    </div>
  );
}
