"use client";

import { createContext, useContext } from "react";
import { exampleFor, ipaFor, primaryOf, varietiesOf, wordFor, type Accent, type Variety } from "@/content/accent";
import { Emoji } from "./emoji";
import { speak } from "./speech";
import { useT } from "./ui-lang";

const AccentCtx = createContext<Accent>("both");

/** Giọng người học chọn (Anh-Anh / Anh-Mỹ / cả hai), cho mọi chỗ hiện từ và phiên âm */
export function AccentProvider({ value, children }: { value: Accent; children: React.ReactNode }) {
  return <AccentCtx.Provider value={value}>{children}</AccentCtx.Provider>;
}

export function useAccent(): { accent: Accent; primary: Variety; varieties: Variety[] } {
  const accent = useContext(AccentCtx);
  return { accent, primary: primaryOf(accent), varieties: varietiesOf(accent) };
}

const FLAG_EMOJI: Record<Variety, string> = { uk: "🇬🇧", us: "🇺🇸" };

/** Tên giọng theo ngôn ngữ trang */
export function useVarietyLabel(): (v: Variety) => string {
  const t = useT();
  return (v) => (v === "uk" ? t("Anh-Anh", "イギリス英語", "British English") : t("Anh-Mỹ", "アメリカ英語", "American English"));
}

/** Cờ nhỏ (hình Twemoji, hiện được cả trên Windows) */
export function Flag({ v, className = "h-4 w-4" }: { v: Variety; className?: string }) {
  const label = useVarietyLabel();
  return <Emoji e={FLAG_EMOJI[v]} className={`align-[-0.15em] ${className}`} label={label(v)} />;
}

type W = { en: string; enUk?: string; ipa?: string; ipaUk?: string };

/** Từ theo giọng chính; nếu chọn cả hai và từ Mỹ khác thì ghi thêm bên dưới */
export function WordText({ w, className = "", subClassName = "text-sm font-normal text-slate-500" }: { w: W; className?: string; subClassName?: string }) {
  const { accent, primary } = useAccent();
  const main = wordFor(w, primary);
  const other = accent === "both" && wordFor(w, "us") !== main ? wordFor(w, "us") : "";
  return (
    <span className={className}>
      {main}
      {other && (
        <span className={`block ${subClassName}`}>
          <Flag v="us" className="h-3.5 w-3.5" /> {other}
        </span>
      )}
    </span>
  );
}

/** Phiên âm theo giọng đã chọn: cả hai thì hiện 🇬🇧 /…/ 🇺🇸 /…/ (giống nhau thì hiện một lần) */
export function WordIpa({ w, className = "" }: { w: W; className?: string }) {
  const { varieties } = useAccent();
  const items = varieties.map((v) => ({ v, ipa: ipaFor(w, v) })).filter((x) => x.ipa);
  if (!items.length) return null;
  const same = items.length === 2 && items[0].ipa === items[1].ipa;
  const show = same ? [items[0]] : items;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 font-mono text-sky-700 ${className}`}>
      {show.map((x) => (
        <span key={x.v} className="whitespace-nowrap">
          {varieties.length > 1 && !same && <Flag v={x.v} className="mr-0.5 h-3.5 w-3.5" />}/{x.ipa}/
        </span>
      ))}
    </span>
  );
}

/** Nút nghe một từ: cả hai giọng thì 2 nút 🇬🇧🔊 🇺🇸🔊, còn không thì 1 nút */
export function SpeakWord({ w, className = "", compact = false }: { w: W; className?: string; compact?: boolean }) {
  const { varieties } = useAccent();
  const t = useT();
  const label = useVarietyLabel();
  const list = compact ? varieties.slice(0, 1) : varieties;
  return (
    <span className="inline-flex gap-1.5">
      {list.map((v) => (
        <button
          key={v}
          type="button"
          aria-label={`${t("Nghe", "聞く", "Listen")} (${label(v)}): ${wordFor(w, v)}`}
          onClick={(e) => {
            e.stopPropagation();
            speak(wordFor(w, v), undefined, v);
          }}
          className={`inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-2 text-xl transition hover:bg-sky-200 active:scale-90 ${className}`}
        >
          {list.length > 1 && <Flag v={v} className="h-4 w-4" />}🔊
        </button>
      ))}
    </span>
  );
}

/** Câu ví dụ theo giọng chính (Anh-Anh: đổi cách viết) */
export function ExampleText({ w }: { w: W & { example?: string } }) {
  const { primary } = useAccent();
  return <>{exampleFor(w, primary)}</>;
}

/** Nút nghe câu ví dụ: cả hai giọng thì 2 nút */
export function SpeakExample({ w, rate = 0.8, className = "" }: { w: W & { example?: string }; rate?: number; className?: string }) {
  const { varieties } = useAccent();
  const t = useT();
  const label = useVarietyLabel();
  if (!w.example) return null;
  return (
    <span className="inline-flex shrink-0 flex-col gap-1">
      {varieties.map((v) => (
        <button
          key={v}
          type="button"
          aria-label={`${t("Nghe câu", "例文を聞く", "Listen to the sentence")} (${label(v)})`}
          onClick={(e) => {
            e.stopPropagation();
            speak(exampleFor(w, v), rate, v);
          }}
          className={`inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-1 text-base transition hover:bg-sky-200 active:scale-90 ${className}`}
        >
          {varieties.length > 1 && <Flag v={v} className="h-3.5 w-3.5" />}🔊
        </button>
      ))}
    </span>
  );
}
