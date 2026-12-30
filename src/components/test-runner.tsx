"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { finishMission, saveAnswer, saveResult } from "@/app/actions";
import { showJa, showVi, type Explain } from "@/content/vocab";
import type { Section, TestQuestion } from "@/lib/test-builder";
import { ProgressBar } from "./progress-bar";
import { playLine, speak, stopSpeech } from "./speech";
import { useT } from "@/components/ui-lang";

/**
 * Kiểm tra tổng hợp: làm lần lượt từng câu; bỏ ngang thì không lưu điểm.
 * Xong: điểm theo từng phần, danh sách câu sai kèm đáp án và giải thích, ôn lại câu sai (không tính điểm).
 */

type T3 = [string, string, string];
export const SECTION_LABEL: Record<Section, { icon: string; name: T3 }> = {
  vocab: { icon: "📖", name: ["Từ vựng", "単語", "Vocabulary"] },
  ipa: { icon: "🔤", name: ["Phát âm", "発音", "Pronunciation"] },
  grammar: { icon: "📘", name: ["Ngữ pháp", "文法", "Grammar"] },
  reading: { icon: "📰", name: ["Đọc hiểu", "読解", "Reading"] },
  listening: { icon: "🎧", name: ["Nghe", "リスニング", "Listening"] },
};

const ASK: Record<TestQuestion["ask"], T3> = {
  meaning: ["Từ này nghĩa là gì?", "この単語の意味は？", "What does this word mean?"],
  word: ["Chọn từ tiếng Anh đúng", "正しい英単語を選ぼう", "Choose the English word"],
  listenWord: ["Nghe và chọn từ bạn nghe được", "聞こえた単語を選ぼう", "Listen and choose the word you hear"],
  ipa: ["Chọn phiên âm đúng", "正しい発音記号を選ぼう", "Choose the correct pronunciation"],
  grammar: ["Chọn đáp án đúng", "正しい答えを選ぼう", "Choose the correct answer"],
  grammarListen: ["Nghe và chọn câu bạn nghe được", "聞こえた文を選ぼう", "Listen and choose what you hear"],
  reading: ["Đọc đoạn văn rồi trả lời", "文章を読んで答えよう", "Read the text and answer"],
  listening: ["Nghe hội thoại rồi trả lời", "会話を聞いて答えよう", "Listen to the dialogue and answer"],
};

type Answer = { q: TestQuestion; picked: number; ok: boolean };

function useDialogue(lines: NonNullable<TestQuestion["dialogue"]>["lines"] | undefined) {
  const [playing, setPlaying] = useState(false);
  const [line, setLine] = useState<number | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const halt = () => {
    stop.current?.();
    stop.current = null;
    stopSpeech();
    setPlaying(false);
    setLine(null);
  };
  const play = () => {
    if (!lines) return;
    halt();
    setPlaying(true);
    const go = (i: number) => {
      if (i >= lines.length) return halt();
      setLine(i);
      stop.current = playLine(lines[i].en, {
        who: lines[i].who,
        onEnd: () => {
          const timer = setTimeout(() => go(i + 1), 400);
          stop.current = () => clearTimeout(timer);
        },
      });
    };
    go(0);
  };
  useEffect(() => () => stop.current?.(), []);
  return { playing, line, play, halt };
}

function Prompt({ text }: { text: string }) {
  const parts = text.split(/_{2,}/);
  return (
    <p lang="en" className="text-xl leading-relaxed font-bold sm:text-2xl">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="mx-1 inline-block min-w-16 border-b-4 border-amber-400 align-baseline">&nbsp;</span>}
        </span>
      ))}
    </p>
  );
}

function QuestionView({ q, explain, onDone }: { q: TestQuestion; explain: Explain; onDone: (picked: number) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const dlg = useDialogue(q.dialogue?.lines);
  const [showScript, setShowScript] = useState(false);
  const answered = picked !== null;
  const autoListen = q.ask === "listenWord" || q.ask === "grammarListen" || (q.ask === "reading" && !q.prompt);

  useEffect(() => {
    if (autoListen && q.speak) speak(q.speak, 0.9);
    if (q.dialogue) dlg.play();
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.id]);

  function choose(i: number) {
    if (answered) return;
    dlg.halt();
    setPicked(i);
    if (q.after) speak(q.after, 0.9);
  }

  const ok = picked === q.answer;
  const explainText = [showVi(explain) ? q.explainVi : "", showJa(explain) ? q.explainJa : ""].filter(Boolean) as string[];
  const shortOptions = q.options.every((o) => o.length < 26);
  const enOptions = q.ask !== "meaning";
  return (
    <div className="space-y-4">
      <div className="card pop space-y-4 text-center">
        <p className="text-slate-500">
          {SECTION_LABEL[q.section].icon} {t(...ASK[q.ask])}
        </p>

        {q.passage && (
          <div className="max-h-72 overflow-y-auto rounded-2xl bg-amber-50 p-4 text-left ring-1 ring-amber-100">
            <p className="mb-2 font-bold">{q.passage.title}</p>
            <p lang="en" className="leading-relaxed whitespace-pre-line">
              {q.passage.text}
            </p>
          </div>
        )}

        {q.dialogue && (
          <div className="space-y-2">
            <p className="font-bold">{q.dialogue.title}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {dlg.playing ? (
                <button onClick={dlg.halt} className="btn bg-rose-400 px-4 py-2 text-white hover:bg-rose-500">
                  ⏹ {t("Dừng", "停止", "Stop")}
                </button>
              ) : (
                <button onClick={dlg.play} className="btn bg-sky-500 px-4 py-2 text-white hover:bg-sky-600">
                  ▶️ {t("Nghe hội thoại", "会話を聞く", "Play the dialogue")}
                </button>
              )}
            </div>
            {dlg.playing && dlg.line !== null && (
              <p className="text-sm text-slate-500">
                {q.dialogue.lines[dlg.line].who === "m" ? "👨" : "👩"} {q.dialogue.lines[dlg.line].speaker} · {dlg.line + 1}/{q.dialogue.lines.length}
              </p>
            )}
          </div>
        )}

        {autoListen && q.speak && (
          <button onClick={() => speak(q.speak!, 0.9)} className="rounded-full bg-sky-100 p-6 text-5xl active:scale-90" aria-label={t("Nghe lại", "もう一度聞く", "Listen again")}>
            🔊
          </button>
        )}

        {q.prompt && (
          <div className="flex items-center justify-center gap-2">
            {q.ask === "word" ? <p className="text-xl font-bold sm:text-2xl">{q.prompt}</p> : <Prompt text={q.prompt} />}
            {q.speak && !autoListen && q.ask !== "grammar" && (
              <button onClick={() => speak(q.speak!, 0.9)} className="shrink-0 rounded-full bg-sky-100 px-2.5 py-1.5 text-xl" aria-label={t("Nghe câu hỏi", "問題を聞く", "Listen to the question")}>
                🔊
              </button>
            )}
          </div>
        )}

        <div className={`grid gap-3 ${shortOptions ? "grid-cols-2" : "grid-cols-1"}`}>
          {q.options.map((o, i) => {
            const right = i === q.answer;
            const state = !answered ? "bg-white hover:bg-amber-50" : right ? "bg-emerald-400 text-white" : i === picked ? "bg-rose-300 text-white shake" : "bg-white opacity-40";
            return (
              <button key={i} disabled={answered} lang={enOptions ? "en" : undefined} onClick={() => choose(i)} className={`btn min-h-14 px-3 text-lg ring-1 ring-black/5 ${state}`}>
                {o}
              </button>
            );
          })}
        </div>
      </div>

      {answered && (
        <div className="pop space-y-3 text-center">
          <p className={`text-2xl font-extrabold ${ok ? "text-emerald-600" : "text-rose-500"}`}>{ok ? "Correct! 🎉" : "Oops! 💪"}</p>
          {(!ok || explainText.length > 0 || q.after || q.dialogue) && (
            <div className="card space-y-2 py-3 text-left">
              {!ok && (
                <p>
                  {t("Đáp án", "答え", "Answer")}: <b>{q.options[q.answer]}</b>
                </p>
              )}
              {q.after && (
                <p className="flex items-center gap-2 text-slate-700">
                  <button onClick={() => speak(q.after!, 0.9)} className="rounded-full bg-sky-100 px-2 py-1" aria-label={t("Nghe câu", "文を聞く", "Listen to the sentence")}>
                    🔊
                  </button>
                  <span lang="en" className="italic">
                    {q.after}
                  </span>
                </p>
              )}
              {explainText.map((x, i) => (
                <p key={i} className="text-sm text-slate-600">
                  💡 {x}
                </p>
              ))}
              {q.dialogue && (
                <div>
                  <button onClick={() => setShowScript((s) => !s)} className="text-sm font-bold text-sky-700 hover:underline">
                    📄 {showScript ? t("Ẩn lời thoại", "スクリプトを隠す", "Hide the script") : t("Xem lời thoại", "スクリプトを見る", "Show the script")}
                  </button>
                  {showScript && (
                    <ul lang="en" className="mt-2 space-y-1 text-sm">
                      {q.dialogue.lines.map((l, i) => (
                        <li key={i}>
                          <b>
                            {l.who === "m" ? "👨" : "👩"} {l.speaker}:
                          </b>{" "}
                          {l.en}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
          <button onClick={() => onDone(picked!)} autoFocus className="btn w-full bg-amber-400 text-white hover:bg-amber-500">
            {t("Tiếp theo", "次へ", "Next")} →
          </button>
        </div>
      )}
    </div>
  );
}

/** mission: nhiệm vụ 5 phút mỗi ngày (lưu vào ngày hôm nay, không phải điểm kiểm tra) */
export function TestRunner({ questions, levelId, levelCode, n, explain, mission = false }: { questions: TestQuestion[]; levelId: string; levelCode: string; n: number; explain: Explain; mission?: boolean }) {
  const t = useT();
  const router = useRouter();
  // review: ôn lại câu sai (không lưu điểm, không tính vào ôn tập)
  const [run, setRun] = useState<{ list: TestQuestion[]; review: boolean }>({ list: questions, review: false });
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [main, setMain] = useState<Answer[] | null>(null);
  const saved = useRef(false);
  const done = index >= run.list.length;

  function answer(picked: number) {
    const q = run.list[index];
    const ok = picked === q.answer;
    const next = [...answers, { q, picked, ok }];
    setAnswers(next);
    setIndex(index + 1);
    if (run.review) return;
    if (q.wordId) void saveAnswer(q.wordId, ok);
    // câu cuối của lượt chính: lưu điểm (bỏ ngang thì không lưu)
    if (index + 1 >= run.list.length && !saved.current) {
      saved.current = true;
      setMain(next);
      const correct = next.filter((a) => a.ok).length;
      if (mission) void finishMission(next.length, correct);
      else void saveResult("test", `test:${levelId}`, next.length, correct);
    }
  }
  const home = mission ? "/home" : "/learn/test";

  function exit() {
    const ask = mission
      ? t("Thoát bây giờ thì nhiệm vụ hôm nay chưa được tính. Thoát nhé?", "今やめると、今日のミッションは達成になりません。やめますか？", "If you quit now, today's mission won't count. Quit?")
      : t("Thoát bây giờ thì điểm bài này không được lưu. Thoát nhé?", "今やめると、このテストの点数は保存されません。やめますか？", "If you quit now, this test won't be saved. Quit?");
    if (!run.review && index > 0 && !done && !confirm(ask)) return;
    stopSpeech();
    router.push(home);
  }

  if (!run.list.length)
    return (
      <div className="card mx-auto mt-8 max-w-2xl text-center">
        <p className="text-lg">{t("Cấp độ này chưa đủ nội dung để làm bài.", "このレベルにはまだ問題を作るだけの内容がありません。", "This level doesn't have enough content yet.")}</p>
        <Link href={home} className="btn mt-4 bg-slate-100">
          {t("Quay lại", "戻る", "Back")}
        </Link>
      </div>
    );

  if (done) {
    const result = run.review ? answers : (main ?? answers);
    const list = main ?? result;
    const correct = list.filter((a) => a.ok).length;
    const ratio = list.length ? correct / list.length : 0;
    const wrong = list.filter((a) => !a.ok);
    const bySection = (["vocab", "ipa", "grammar", "reading", "listening"] as Section[])
      .map((s) => ({ s, all: list.filter((a) => a.q.section === s) }))
      .filter((x) => x.all.length);
    return (
      <div className="mx-auto max-w-3xl space-y-4 pt-4">
        <div className="card pop text-center">
          <div className="text-5xl">{ratio >= 0.9 ? "🏆" : ratio >= 0.7 ? "🎉" : ratio >= 0.5 ? "👍" : "💪"}</div>
          <h2 className="mt-2 text-3xl font-extrabold">
            {correct}/{list.length} <span className="text-xl text-slate-500">({Math.round(ratio * 100)}%)</span>
          </h2>
          {mission && !run.review && <p className="mt-1 text-lg font-bold text-emerald-600">✅ {t("Xong nhiệm vụ hôm nay!", "今日のミッション達成！", "Today's mission done!")}</p>}
          <p className="text-slate-500">
            {mission ? `⏱️ ${t("Nhiệm vụ hôm nay", "今日のミッション", "Today's mission")}` : "📝"} {levelCode} · {list.length} {t("câu", "問", "questions")}
            {run.review && <span> · {t("vừa ôn lại câu sai (không tính điểm)", "間違えた問題を復習しました（点数には入りません）", "you just reviewed the wrong answers (not scored)")}</span>}
          </p>
        </div>

        <section className="card space-y-2">
          <h3 className="font-bold">{t("Theo từng phần", "パート別", "By section")}</h3>
          {bySection.map(({ s, all }) => {
            const c = all.filter((a) => a.ok).length;
            return (
              <div key={s} className="flex items-center gap-3">
                <span className="w-32 shrink-0 text-sm sm:w-40">
                  {SECTION_LABEL[s].icon} {t(...SECTION_LABEL[s].name)}
                </span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full ${c / all.length >= 0.7 ? "bg-emerald-400" : c / all.length >= 0.4 ? "bg-amber-400" : "bg-rose-400"}`} style={{ width: `${(c / all.length) * 100}%` }} />
                </div>
                <span className="w-12 shrink-0 text-right text-sm font-bold">
                  {c}/{all.length}
                </span>
              </div>
            );
          })}
        </section>

        {wrong.length > 0 && (
          <section className="card space-y-2">
            <h3 className="font-bold">
              ❌ {t("Câu sai", "間違えた問題", "Wrong answers")} ({wrong.length})
            </h3>
            <ul className="divide-y divide-slate-100">
              {wrong.map(({ q, picked }) => {
                const ex = [showVi(explain) ? q.explainVi : "", showJa(explain) ? q.explainJa : ""].filter(Boolean);
                return (
                  <li key={q.id} className="space-y-0.5 py-2 text-sm">
                    <div className="text-slate-500">
                      {SECTION_LABEL[q.section].icon} {t(...ASK[q.ask])}
                      {q.passage && ` · ${q.passage.title}`}
                      {q.dialogue && ` · ${q.dialogue.title}`}
                    </div>
                    {(q.prompt || q.speak) && (
                      <div lang={q.ask === "word" ? undefined : "en"} className="font-bold">
                        {q.prompt || `🔊 ${q.speak}`}
                      </div>
                    )}
                    <div>
                      <span className="text-rose-500 line-through">{q.options[picked]}</span> → <b className="text-emerald-600">{q.options[q.answer]}</b>
                    </div>
                    {ex.map((x, i) => (
                      <div key={i} className="text-slate-600">
                        💡 {x}
                      </div>
                    ))}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          {wrong.length > 0 && (
            <button
              onClick={() => {
                setRun({ list: wrong.map((w) => w.q), review: true });
                setIndex(0);
                setAnswers([]);
              }}
              className="btn bg-rose-400 text-white hover:bg-rose-500"
            >
              🔁 {t("Ôn lại câu sai", "間違えた問題を復習", "Review wrong answers")}
            </button>
          )}
          {mission ? (
            <>
              <Link href="/family" className="btn bg-amber-400 text-white hover:bg-amber-500">
                🏆 {t("Tiến độ cả nhà", "家族の記録", "Family progress")}
              </Link>
              <Link href="/home" className="btn bg-slate-100 hover:bg-slate-200">
                🏠 {t("Trang chủ", "ホーム", "Home")}
              </Link>
            </>
          ) : (
            <>
              {/* <a> để tải lại trang: đề mới */}
              <a href={`/learn/test/${levelId}?n=${n}`} className="btn bg-amber-400 text-white hover:bg-amber-500">
                📝 {t("Làm bài mới", "新しいテスト", "New test")}
              </a>
              <Link href="/learn/test" className="btn bg-slate-100 hover:bg-slate-200">
                {t("Quay lại", "戻る", "Back")}
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  const q = run.list[index];
  return (
    <div className="mx-auto max-w-2xl space-y-5 pt-2">
      <div className="sticky top-12 z-20 -mx-2 flex items-center gap-3 bg-amber-50/95 px-2 py-2 backdrop-blur">
        <button onClick={exit} className="text-2xl text-slate-400" aria-label={t("Thoát", "終了", "Exit")}>
          ✕
        </button>
        <div className="flex-1">
          <ProgressBar value={index} max={run.list.length} />
        </div>
        <span className="text-sm text-slate-500">
          {run.review && "🔁 "}
          {index + 1}/{run.list.length}
        </span>
      </div>
      <QuestionView key={`${run.review}-${index}-${q.id}`} q={q} explain={explain} onDone={answer} />
    </div>
  );
}
