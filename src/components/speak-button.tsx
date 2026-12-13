"use client";

import { speak } from "./speech";

export function SpeakButton({ text, rate, className = "", label = "🔊" }: {
  text: string;
  rate?: number;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={`Nghe: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, rate);
      }}
      className={`rounded-full bg-sky-100 px-3 py-2 text-xl transition hover:bg-sky-200 active:scale-90 ${className}`}
    >
      {label}
    </button>
  );
}
