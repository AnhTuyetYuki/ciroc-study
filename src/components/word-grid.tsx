"use client";

import { useEffect, useRef, useState } from "react";
import type { Explain, VocabWord } from "@/content/vocab";
import { Emoji } from "./emoji";
import { ExampleText, SpeakExample, SpeakWord, WordIpa, WordText } from "./accent";
import { Meaning } from "./meaning";
import { Stars } from "./stars";
import { useT } from "@/components/ui-lang";

/**
 * Danh sách từ dạng ô gọn: chỉ hình, từ tiếng Anh và nút loa.
 * Bấm ô (hoặc ⋯) để mở cửa sổ xem phiên âm, nghĩa, câu ví dụ; ← → để xem từ trước/sau; Esc để đóng.
 */
export function WordGrid({ words, explain, boxes }: { words: VocabWord[]; explain: Explain; boxes: Record<string, number> }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const w = open === null ? null : words[open];

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % words.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + words.length) % words.length));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, words.length]);

  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]">
        {words.map((x, i) => (
          <li key={x.id} className="relative flex min-h-24 flex-col items-center rounded-2xl bg-white p-2 text-center shadow-sm ring-1 ring-black/5">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${t("Xem thêm", "詳しく", "More")}: ${x.en}`}
              className="flex w-full flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 hover:bg-amber-50"
            >
              {x.emoji && <Emoji e={x.emoji} className="h-9 w-9 sm:h-10 sm:w-10" />}
              <WordText w={x} className="text-sm leading-tight font-bold break-words sm:text-base" subClassName="text-xs font-normal text-slate-400" />
            </button>
            <div className="mt-1 flex w-full items-center justify-between">
              <SpeakWord w={x} compact className="px-2 py-0.5 text-base" />
              <button type="button" onClick={() => setOpen(i)} className="rounded-full px-2 py-0.5 text-slate-400 hover:bg-slate-100" aria-label={`${t("Mở rộng", "開く", "Open")}: ${x.en}`}>
                ⋯
              </button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(null); // bấm ra ngoài
        }}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl p-0 shadow-xl backdrop:bg-slate-900/40"
      >
        {w && (
          <div className="space-y-3 p-5">
            <div className="flex items-start gap-3">
              {w.emoji && <Emoji e={w.emoji} className="h-16 w-16 shrink-0" />}
              <div className="min-w-0 flex-1">
                <WordText w={w} className="block text-2xl font-extrabold break-words" subClassName="text-base font-semibold text-slate-500" />
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <WordIpa w={w} />
                  {w.pos && <span className="rounded bg-slate-100 px-1.5 text-xs text-slate-500">{w.pos}</span>}
                </div>
              </div>
              <button type="button" onClick={() => setOpen(null)} className="rounded-full px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100" aria-label={t("Đóng", "閉じる", "Close")}>
                ✕
              </button>
            </div>
            <div className="flex items-center gap-3">
              <SpeakWord w={w} />
              <Meaning vi={w.vi} ja={w.ja} explain={explain} className="text-lg" />
            </div>
            {w.example && (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3">
                <div className="min-w-0 flex-1">
                  <p className="italic">“<ExampleText w={w} />”</p>
                  <Meaning vi={w.exampleVi} ja={w.exampleJa} explain={explain} className="block text-sm text-slate-600" sub="text-slate-500" />
                </div>
                <SpeakExample w={w} />
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button type="button" onClick={() => setOpen((i) => (i === null ? i : (i - 1 + words.length) % words.length))} className="rounded-xl px-3 py-2 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">
                ←
              </button>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Stars box={boxes[w.id] ?? 0} />
                <span>
                  {(open ?? 0) + 1}/{words.length}
                </span>
              </div>
              <button type="button" onClick={() => setOpen((i) => (i === null ? i : (i + 1) % words.length))} className="rounded-xl px-3 py-2 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">
                →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
