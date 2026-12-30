"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { savePractice, saveResult } from "@/app/actions";
import { normalizeAnswer, orderTokens, spokenText, type Exercise } from "@/content/lesson-parse";
import { showJa, showVi, type Explain } from "@/content/vocab";
import { Finish } from "./finish";
import { ProgressBar } from "./progress-bar";
import { speak } from "./speech";
import { useT } from "@/components/ui-lang";

/**
 * Làm bài tập ngữ pháp / câu hỏi bài đọc. 4 dạng:
 * chọn đáp án · điền chỗ trống · sắp xếp từ thành câu · nghe rồi chọn.
 * Điểm = số câu đúng ngay lần đầu.
 */

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const PROMPT: Record<string, [string, string, string]> = {
  choice: ["Chọn đáp án đúng", "正しい答えを選ぼう", "Choose the correct answer"],
  fill: ["Điền vào chỗ trống", "空欄をうめよう", "Fill in the blank"],
  order: ["Sắp xếp các từ thành câu đúng", "単語を並べて正しい文にしよう", "Put the words in order"],
  listen: ["Nghe và chọn câu bạn nghe được", "聞こえた文を選ぼう", "Listen and choose what you hear"],
} as const;

type Prepared = { ex: Exercise; options: string[]; tiles: { id: number; w: string }[] };

function prepare(ex: Exercise): Prepared {
  const options = ex.kind === "choice" || ex.kind === "listen" ? shuffle(ex.answers) : [];
  let tiles: Prepared["tiles"] = [];
  if (ex.kind === "order") {
    const words = orderTokens(ex.answers[0]).words;
    // xáo đến khi khác thứ tự đúng
    let s = shuffle(words);
    for (let k = 0; k < 5 && s.join(" ") === words.join(" "); k++) s = shuffle(words);
    tiles = s.map((w, id) => ({ id, w }));
  }
  return { ex, options, tiles };
}

/** Đề bài: chỗ trống ___ được tô màu (hoặc thay bằng ô nhập) */
function Prompt({ text, blank }: { text: string; blank?: React.ReactNode }) {
  const parts = text.split(/_{2,}/);
  return (
    <p className="text-xl leading-relaxed font-bold sm:text-2xl">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && (blank ?? <span className="mx-1 inline-block min-w-16 border-b-4 border-amber-400 align-baseline">&nbsp;</span>)}
        </span>
      ))}
    </p>
  );
}

export function ExerciseRunner({
  items,
  explain,
  kind,
  scope,
  backHref,
  againHref,
}: {
  items: Exercise[];
  explain: Explain;
  kind: "grammar" | "reading" | "listening";
  scope: string;
  backHref: string;
  againHref: string;
}) {
  // Xáo đáp án sau khi hiển thị (Math.random), tránh lệch giữa server và trình duyệt
  const tr = useT();
  const [queue, setQueue] = useState<ReturnType<typeof prepare>[] | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setQueue(items.map(prepare)), [items]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const saved = useRef(false);
  const done = !!queue && index >= queue.length;
  const q = queue?.[Math.min(index, queue.length - 1)];

  useEffect(() => {
    if (!done && q?.ex.kind === "listen") speak(q.ex.answers[0], 0.9);
  }, [index, done, q]);

  useEffect(() => {
    if (done && !saved.current && queue?.length) {
      saved.current = true;
      void saveResult(kind, scope, queue.length, score);
    }
  }, [done, queue, kind, scope, score]);

  if (!queue) return <div className="mx-auto min-h-96 max-w-2xl" />;
  if (!queue.length)
    return (
      <div className="card mx-auto mt-8 max-w-2xl text-center">
        <p className="text-lg">{tr("Bài này chưa có câu hỏi.", "このレッスンにはまだ問題がありません。", "This lesson has no questions yet.")}</p>
        <Link href={backHref} className="btn mt-4 bg-slate-100">
          {tr("Quay lại", "戻る", "Back")}
        </Link>
      </div>
    );
  if (done) return <Finish correct={score} total={queue.length} backHref={backHref} againHref={againHref} />;

  const { ex } = q!;
  const qq = q!;
  const answered = result !== null;

  function finish(ok: boolean) {
    setResult(ok);
    if (ok) setScore((s) => s + 1);
    void savePractice();
    const say = spokenText(ex);
    if (say && ex.kind !== "listen") speak(say, 0.9);
  }

  function next() {
    setIndex((i) => i + 1);
    setPicked(null);
    setTyped("");
    setBuilt([]);
    setResult(null);
  }

  const correctText =
    ex.kind === "fill" ? ex.answers[0] : ex.kind === "order" ? ex.answers[0] : ex.answers[0];
  const explainText = [showVi(explain) ? ex.explainVi : "", showJa(explain) ? ex.explainJa : ""].filter(Boolean);

  return (
    <div className="mx-auto max-w-2xl space-y-5 pt-2">
      <div className="sticky top-12 z-20 -mx-2 flex items-center gap-3 bg-amber-50/95 px-2 py-2 backdrop-blur">
        <Link href={backHref} className="text-2xl text-slate-400" aria-label={tr("Thoát", "終了", "Exit")}>
          ✕
        </Link>
        <div className="flex-1">
          <ProgressBar value={index} max={queue.length} />
        </div>
        <span className="text-sm text-slate-500">
          {index + 1}/{queue.length}
        </span>
      </div>

      <div key={index} className="card pop space-y-4 text-center">
        <p className="text-slate-500">{tr(...PROMPT[ex.kind])}</p>

        {ex.kind === "listen" && (
          <button onClick={() => speak(ex.answers[0], 0.9)} className="rounded-full bg-sky-100 p-6 text-5xl active:scale-90" aria-label={tr("Nghe lại", "もう一度聞く", "Listen again")}>
            🔊
          </button>
        )}

        {ex.kind === "choice" && <Prompt text={ex.prompt} />}

        {ex.kind === "fill" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (answered || !typed.trim()) return;
              finish(ex.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(typed)));
            }}
            className="space-y-3"
          >
            <Prompt
              text={ex.prompt}
              blank={
                <input
                  autoFocus
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  disabled={answered}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={tr("Đáp án", "答え", "Answer")}
                  className={`mx-1 w-36 rounded-lg border-b-4 bg-amber-50 px-2 text-center outline-none ${
                    answered ? (result ? "border-emerald-400 text-emerald-700" : "border-rose-400 text-rose-600 line-through") : "border-amber-400"
                  }`}
                />
              }
            />
            {!answered && (
              <button className="btn bg-amber-400 px-6 text-white hover:bg-amber-500 disabled:opacity-50" disabled={!typed.trim()}>
                {tr("Kiểm tra", "答え合わせ", "Check")}
              </button>
            )}
          </form>
        )}

        {ex.kind === "order" && (
          <div className="space-y-4">
            <div className="flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-300 p-2">
              {built.map((id) => (
                <button
                  key={id}
                  disabled={answered}
                  onClick={() => setBuilt((b) => b.filter((x) => x !== id))}
                  className="rounded-xl bg-amber-100 px-3 py-2 text-lg font-bold ring-1 ring-amber-300"
                >
                  {qq.tiles[id].w}
                </button>
              ))}
              {built.length === qq.tiles.length && <span className="text-lg font-bold">{orderTokens(ex.answers[0]).end}</span>}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {qq.tiles.map((t) => (
                <button
                  key={t.id}
                  disabled={answered || built.includes(t.id)}
                  onClick={() => setBuilt((b) => [...b, t.id])}
                  className={`rounded-xl bg-white px-3 py-2 text-lg font-bold ring-1 ring-slate-200 ${built.includes(t.id) ? "opacity-20" : "hover:bg-amber-50"}`}
                >
                  {t.w}
                </button>
              ))}
            </div>
            {!answered && (
              <button
                disabled={built.length !== qq.tiles.length}
                onClick={() => {
                  const mine = normalizeAnswer(built.map((id) => qq.tiles[id].w).join(" "));
                  finish(ex.answers.some((a) => normalizeAnswer(orderTokens(a).words.join(" ")) === mine));
                }}
                className="btn bg-amber-400 px-6 text-white hover:bg-amber-500 disabled:opacity-50"
              >
                {tr("Kiểm tra", "答え合わせ", "Check")}
              </button>
            )}
          </div>
        )}

        {(ex.kind === "choice" || ex.kind === "listen") && (
          <div className={`grid gap-3 ${qq.options.every((o) => o.length < 24) ? "grid-cols-2" : "grid-cols-1"}`}>
            {qq.options.map((o) => {
              const right = o === ex.answers[0];
              const state = !answered ? "bg-white hover:bg-amber-50" : right ? "bg-emerald-400 text-white" : o === picked ? "bg-rose-300 text-white shake" : "bg-white opacity-40";
              return (
                <button
                  key={o}
                  disabled={answered}
                  onClick={() => {
                    setPicked(o);
                    finish(right);
                  }}
                  className={`btn min-h-14 px-3 text-lg ring-1 ring-black/5 ${state}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {answered && (
        <div className="pop space-y-3 text-center">
          <p className={`text-2xl font-extrabold ${result ? "text-emerald-600" : "text-rose-500"}`}>{result ? "Correct! 🎉" : "Oops! 💪"}</p>
          {(!result || explainText.length > 0 || spokenText(ex)) && (
            <div className="card space-y-2 py-3 text-left">
              {!result && (
                <p>
                  {tr("Đáp án", "答え", "Answer")}: <b>{correctText}</b>
                </p>
              )}
              {spokenText(ex) && (
                <p className="flex items-center gap-2 text-slate-700">
                  <button onClick={() => speak(spokenText(ex)!, 0.9)} className="rounded-full bg-sky-100 px-2 py-1" aria-label={tr("Nghe câu", "文を聞く", "Listen to the sentence")}>
                    🔊
                  </button>
                  <span className="italic">{spokenText(ex)}</span>
                </p>
              )}
              {explainText.map((t, i) => (
                <p key={i} lang={i === 0 && showVi(explain) && ex.explainVi ? "vi" : "ja"} className="text-sm text-slate-600">
                  💡 {t}
                </p>
              ))}
            </div>
          )}
          <button onClick={next} autoFocus className="btn w-full bg-amber-400 text-white hover:bg-amber-500">
            {tr("Tiếp theo", "次へ", "Next")} →
          </button>
        </div>
      )}
    </div>
  );
}
