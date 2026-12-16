"use client";

import type { Tri } from "@/content/kids";
import { CHARACTER_INFO } from "./character-art";
import { useKid } from "./kid-context";

const CODE = { en: "EN", vi: "VI", ja: "JA" } as const;

/**
 * Chữ dưới hình (màn học): tên đồ vật bằng ngôn ngữ của các bạn đang chọn.
 * Bạn nào đang nói thì dòng đó sáng lên, kèm câu đang nói nếu khác tên (ví dụ tiếng kêu).
 */
export function NameCaptions({ name }: { name: Tri }) {
  const { settings, chars, caption, talking } = useKid();
  if (!settings.showText) return null;
  return (
    <div className="flex flex-wrap justify-center gap-2 px-3" aria-live="polite">
      {chars.map((c) => {
        const info = CHARACTER_INFO[c];
        const text = name[info.lang];
        const active = caption?.c === c;
        const said = active && caption.text !== text ? caption.text : null;
        return (
          <div
            key={c}
            lang={info.lang}
            className={`flex items-center gap-2 rounded-2xl px-3 py-1.5 text-lg font-bold shadow-sm ring-2 transition sm:text-2xl ${
              active ? "scale-105 bg-white ring-current" : "bg-white/70 ring-transparent"
            } ${talking === c ? "animate-pulse" : ""}`}
            style={{ color: info.color }}
          >
            <span className="rounded-md px-1.5 text-xs font-extrabold text-white sm:text-sm" style={{ background: info.color }}>
              {CODE[info.lang]}
            </span>
            <span className="text-slate-800">{text}</span>
            {said && <span className="text-base font-semibold text-slate-500 sm:text-lg">“{said}”</span>}
          </div>
        );
      })}
    </div>
  );
}

/** Phụ đề trong trò chơi: câu nhân vật vừa nói */
export function Subtitle() {
  const { settings, caption } = useKid();
  if (!settings.showText) return null;
  const info = caption ? CHARACTER_INFO[caption.c] : null;
  return (
    <div className="flex min-h-11 justify-center px-3" aria-live="polite">
      {caption && info && (
        <div lang={info.lang} className="float-in flex items-center gap-2 rounded-2xl bg-white px-3 py-1.5 text-lg font-bold text-slate-800 shadow-sm ring-2 sm:text-xl" style={{ ["--tw-ring-color" as string]: info.color }}>
          <span className="rounded-md px-1.5 text-xs font-extrabold text-white sm:text-sm" style={{ background: info.color }}>
            {info.name}
          </span>
          {caption.text}
        </div>
      )}
    </div>
  );
}
