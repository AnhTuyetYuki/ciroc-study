"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { saveToReview } from "@/app/actions";
import { lookupKeys, tokenize, type GlossaryItem } from "@/content/lesson-parse";
import { showJa, showVi, type Explain } from "@/content/vocab";
import { SpeakWord, WordIpa, WordText } from "./accent";
import { Meaning } from "./meaning";
import { playLine, speak, stopSpeech } from "./speech";
import { useT } from "@/components/ui-lang";

export type DictEntry = { id: string; en: string; ipa: string; enUk?: string; ipaUk?: string; vi: string; ja: string };
export type ReaderParagraph = { sentences: string[]; vi?: string; ja?: string };

/**
 * Bài đọc: nghe đọc mẫu (chữ sáng dần theo giọng), chạm vào từ để xem nghĩa,
 * bật/tắt bản dịch từng đoạn. Thanh điều khiển dính ở cuối màn hình.
 */
export function Reader({
  paragraphs,
  dict,
  glossary,
  explain,
}: {
  paragraphs: ReaderParagraph[];
  dict: Record<string, DictEntry>;
  glossary: GlossaryItem[];
  explain: Explain;
}) {
  const flat = useMemo(() => paragraphs.flatMap((p, pi) => p.sentences.map((s) => ({ s, pi, tokens: tokenize(s) }))), [paragraphs]);
  const tr = useT();
  const [cur, setCur] = useState(-1);
  const [pos, setPos] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [trans, setTrans] = useState(false);
  const [pop, setPop] = useState<{ word: string; si: number } | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const stop = useRef<() => void>(() => {});
  const all = useRef(false);

  useEffect(() => () => stop.current(), []);

  function play(i: number, continueAll: boolean) {
    stop.current();
    if (i < 0 || i >= flat.length) {
      setPlaying(false);
      setCur(-1);
      setPos(-1);
      return;
    }
    all.current = continueAll;
    setPlaying(true);
    setCur(i);
    setPos(0);
    document.getElementById(`s-${i}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    stop.current = playLine(flat[i].s, {
      rate: slow ? 0.75 : 1,
      onChar: setPos,
      onEnd: () => {
        if (all.current) setTimeout(() => play(i + 1, true), 250);
        else {
          setPlaying(false);
          setPos(-1);
        }
      },
    });
  }

  function pause() {
    all.current = false;
    stop.current();
    stopSpeech();
    setPlaying(false);
    setPos(-1);
  }

  // Tra từ: từ điển (từ vựng của trang) + chú giải của bài
  const entry = pop ? lookupKeys(pop.word).map((k) => dict[k]).find(Boolean) : undefined;
  const gloss = pop
    ? glossary.filter((g) => {
        const t = g.term.toLowerCase();
        const keys = lookupKeys(pop.word);
        return keys.includes(t) || t.split(/\s+/).some((x) => keys.includes(x));
      })
    : [];

  const starts = paragraphs.map((_, i) => paragraphs.slice(0, i).reduce((n, x) => n + x.sentences.length, 0));
  return (
    <div className="pb-4">
      <div className="space-y-4 text-lg leading-relaxed sm:text-xl sm:leading-loose">
        {paragraphs.map((p, pi) => {
          const showTr = trans && ((showVi(explain) && p.vi) || (showJa(explain) && p.ja));
          return (
            <div key={pi}>
              <p>
                {p.sentences.map((s, k) => {
                  const idx = starts[pi] + k;
                  const tokens = flat[idx].tokens;
                  const active = idx === cur;
                  return (
                    <span key={idx} id={`s-${idx}`} className={`rounded-md transition-colors ${active ? "bg-amber-100" : ""}`}>
                      {tokens.map((t, ti) => {
                        if (!t.word) return <span key={ti}>{t.text}</span>;
                        const next = tokens.slice(ti + 1).find((x) => x.word)?.start ?? s.length;
                        const lit = active && pos >= t.start && pos < next;
                        const known = lookupKeys(t.text).some((k) => dict[k]);
                        return (
                          <button
                            key={ti}
                            type="button"
                            onClick={() => setPop({ word: t.text, si: idx })}
                            className={`rounded px-px transition-colors ${lit ? "bg-amber-300" : "hover:bg-sky-100"} ${
                              known ? "underline decoration-sky-300 decoration-dotted underline-offset-4" : ""
                            }`}
                          >
                            {t.text}
                          </button>
                        );
                      })}{" "}
                    </span>
                  );
                })}
              </p>
              {showTr && (
                <div className="mt-1 space-y-1 border-l-4 border-amber-200 pl-3 text-base text-slate-600">
                  {showVi(explain) && p.vi && <p lang="vi">{p.vi}</p>}
                  {showJa(explain) && p.ja && (
                    <p lang="ja" className={showVi(explain) && p.vi ? "text-slate-500" : ""}>
                      {p.ja}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {pop && (
        <div className="pop fixed inset-x-3 bottom-20 z-30 mx-auto max-w-lg rounded-3xl bg-white p-4 shadow-xl ring-1 ring-black/10" role="dialog" aria-label={`${tr("Nghĩa của", "意味：", "Meaning of")} ${pop.word}`}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-xl font-extrabold">
                {entry ? <WordText w={entry} subClassName="text-sm font-normal text-slate-500" /> : pop.word} {entry && <WordIpa w={entry} className="text-base font-normal" />}
              </div>
              {entry && <Meaning vi={entry.vi} ja={entry.ja} explain={explain} className="block" />}
            </div>
            {entry ? (
              <SpeakWord w={entry} className="px-3 py-1.5 text-lg" />
            ) : (
              <button onClick={() => speak(pop.word)} className="rounded-full bg-sky-100 px-3 py-1.5 text-lg" aria-label={tr("Nghe từ", "単語を聞く", "Listen to the word")}>
                🔊
              </button>
            )}
            <button onClick={() => setPop(null)} className="rounded-full px-3 py-1 text-xl text-slate-400 hover:bg-slate-100" aria-label={tr("Đóng", "閉じる", "Close")}>
              ✕
            </button>
          </div>
          {gloss.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-sm">
              {gloss.map((g) => (
                <li key={g.term}>
                  <b>{g.term}</b> <Meaning vi={g.vi} ja={g.ja} explain={explain} />
                </li>
              ))}
            </ul>
          )}
          {!entry && !gloss.length && <p className="mt-1 text-sm text-slate-500">{tr("Từ này chưa có trong từ điển của trang.", "この単語はまだ辞書にありません。", "This word is not in the dictionary yet.")}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => play(pop.si, false)} className="rounded-xl bg-amber-100 px-3 py-1.5 text-sm font-bold hover:bg-amber-200">
              ▶️ {tr("Nghe cả câu", "文を聞く", "Play sentence")}
            </button>
            {entry &&
              (added.has(entry.id) ? (
                <span className="rounded-xl px-3 py-1.5 text-sm text-emerald-600">✓ {tr("Đã thêm vào ôn tập", "復習に追加しました", "Added to review")}</span>
              ) : (
                <button
                  onClick={() => {
                    void saveToReview(entry.id);
                    setAdded((s) => new Set(s).add(entry.id));
                  }}
                  className="rounded-xl bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-slate-200 hover:bg-amber-50"
                >
                  ⭐ {tr("Thêm vào ôn tập", "復習に追加", "Add to review")}
                </button>
              ))}
          </div>
        </div>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex flex-wrap items-center gap-2 border-t border-amber-200 bg-white/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:-mx-8 lg:px-8">
        {playing ? (
          <button onClick={pause} className="btn bg-amber-400 px-5 py-2 text-base text-white hover:bg-amber-500">
            ⏸ {tr("Dừng", "一時停止", "Pause")}
          </button>
        ) : (
          <button onClick={() => play(cur >= 0 && cur < flat.length - 1 ? cur : 0, true)} className="btn bg-amber-400 px-5 py-2 text-base text-white hover:bg-amber-500">
            ▶️ {cur > 0 ? tr("Đọc tiếp", "続きを再生", "Continue") : tr("Nghe cả bài", "全文を聞く", "Play all")}
          </button>
        )}
        <button
          onClick={() => setSlow((x) => !x)}
          aria-pressed={slow}
          className={`rounded-xl px-3 py-2 text-sm font-bold ring-1 ${slow ? "bg-sky-100 ring-sky-300" : "bg-white ring-slate-200"}`}
        >
          🐢 {tr("Chậm", "ゆっくり", "Slow")}
        </button>
        <button
          onClick={() => setTrans((x) => !x)}
          aria-pressed={trans}
          className={`rounded-xl px-3 py-2 text-sm font-bold ring-1 ${trans ? "bg-sky-100 ring-sky-300" : "bg-white ring-slate-200"}`}
        >
          🌐 {tr("Bản dịch", "訳", "Translation")}
        </button>
        <span className="ml-auto hidden text-xs text-slate-400 sm:inline">{tr("Chạm vào một từ để xem nghĩa", "単語をタップすると意味が見られます", "Tap a word to see its meaning")}</span>
      </div>
    </div>
  );
}
