"use client";

import { useEffect, useRef, useState } from "react";
import { showJa, showVi, type Explain } from "@/content/vocab";
import type { DialogueLine } from "@/content/lesson-parse";
import { playLine, stopSpeech } from "./speech";
import { useT } from "@/components/ui-lang";

/**
 * Hội thoại nghe: phát cả bài (giọng nữ / nam theo người nói), câu đang đọc sáng lên.
 * Có thể ẩn chữ tiếng Anh để luyện nghe, hiện bản dịch, chạm một câu để nghe lại.
 */
export function DialoguePlayer({ lines, explain, hideText = false }: { lines: DialogueLine[]; explain: Explain; hideText?: boolean }) {
  const t = useT();
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [showText, setShowText] = useState(!hideText);
  const [showTr, setShowTr] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const speakers = [...new Set(lines.map((l) => l.speaker))];

  useEffect(() => () => stop.current?.(), []);

  function halt() {
    stop.current?.();
    stop.current = null;
    stopSpeech();
    setPlaying(false);
    setCurrent(null);
  }

  function play(from: number, all: boolean) {
    stop.current?.();
    setPlaying(all);
    const go = (i: number) => {
      if (i >= lines.length) return halt();
      setCurrent(i);
      stop.current = playLine(lines[i].en, {
        who: lines[i].who,
        rate: slow ? 0.8 : 1,
        onEnd: () => {
          if (!all) {
            setCurrent(null);
            return;
          }
          // nghỉ ngắn giữa hai lượt nói
          const timer = setTimeout(() => go(i + 1), 450);
          stop.current = () => clearTimeout(timer);
        },
      });
    };
    go(from);
  }

  const side = (name: string) => speakers.indexOf(name) % 2;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {playing ? (
          <button onClick={halt} className="btn bg-rose-400 px-4 py-2 text-white hover:bg-rose-500">
            ⏹ {t("Dừng", "停止", "Stop")}
          </button>
        ) : (
          <button onClick={() => play(0, true)} className="btn bg-sky-500 px-4 py-2 text-white hover:bg-sky-600">
            ▶️ {t("Nghe cả bài", "全部聞く", "Play all")}
          </button>
        )}
        <label className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="h-4 w-4 accent-sky-500" />
          🐢 {t("Chậm", "ゆっくり", "Slow")}
        </label>
        <label className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
          <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="h-4 w-4 accent-sky-500" />
          🔤 {t("Hiện chữ tiếng Anh", "英文を表示", "Show English text")}
        </label>
        <label className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
          <input type="checkbox" checked={showTr} onChange={(e) => setShowTr(e.target.checked)} className="h-4 w-4 accent-sky-500" />
          🌐 {t("Hiện bản dịch", "訳を表示", "Show translation")}
        </label>
      </div>
      <ol className="space-y-2">
        {lines.map((l, i) => {
          const right = side(l.speaker) === 1;
          const on = current === i;
          return (
            <li key={i} className={`flex items-end gap-2 ${right ? "flex-row-reverse" : ""}`}>
              <div className="flex w-14 shrink-0 flex-col items-center text-center">
                <span className="text-3xl">{l.who === "m" ? "👨" : "👩"}</span>
                <span className="w-full truncate text-xs text-slate-500" title={l.speaker}>
                  {l.speaker}
                </span>
              </div>
              <button
                onClick={() => play(i, false)}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-left shadow-sm ring-1 transition ${
                  on ? "bg-amber-100 ring-amber-400" : right ? "bg-sky-50 ring-sky-100 hover:bg-sky-100" : "bg-white ring-black/5 hover:bg-amber-50"
                }`}
                aria-label={t("Nghe câu này", "この文を聞く", "Listen to this line")}
              >
                {showText ? (
                  <span lang="en" className="block text-lg leading-snug">
                    {l.en}
                  </span>
                ) : (
                  <span className="block text-lg tracking-widest text-slate-400">🔊 · · · · · ·</span>
                )}
                {showTr && showVi(explain) && l.vi && (
                  <span lang="vi" className="mt-1 block text-sm text-slate-600">
                    {l.vi}
                  </span>
                )}
                {showTr && showJa(explain) && l.ja && (
                  <span lang="ja" className="mt-0.5 block text-sm text-slate-500">
                    {l.ja}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
