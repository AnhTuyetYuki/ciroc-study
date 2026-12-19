"use client";

import type { CharacterId } from "@/lib/kid-settings";
import { CHARACTER_INFO, CharacterArt } from "./character-art";
import { useKid } from "./kid-context";

/** Nhân vật bấm được: hiện tên, mấp máy miệng khi nói, nhảy/buồn theo tâm trạng */
export function CharacterButton({ id, onClick, size = "md", highlight = false, disabled = false }: {
  id: CharacterId;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  highlight?: boolean;
  disabled?: boolean;
}) {
  const { talking, mood } = useKid();
  const info = CHARACTER_INFO[id];
  const m = mood[id] ?? "idle";
  const cls = [talking === id ? "is-talking" : "", m === "happy" ? "is-happy" : "", m === "sad" ? "is-sad" : ""].join(" ");
  // Điện thoại: thấp hơn để đủ chỗ cho cả 4 bạn trên một hàng
  const h = size === "lg" ? "h-44 sm:h-56" : size === "sm" ? "h-16 sm:h-24" : "h-20 sm:h-36";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${info.name} (${info.label})`}
      className={`group flex flex-col items-center rounded-3xl px-1 pt-1 pb-2 sm:px-2 transition active:scale-95 ${highlight ? "bg-white/80 ring-4 ring-amber-300" : ""}`}
    >
      <CharacterArt id={id} className={`${h} w-auto ${cls}`} />
      <span className="mt-1 rounded-full px-3 py-0.5 text-sm font-extrabold text-white shadow-sm sm:text-base" style={{ background: info.color }}>
        {info.name}
      </span>
    </button>
  );
}
