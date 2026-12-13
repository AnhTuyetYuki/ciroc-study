import { MASTERED_BOX } from "@/lib/srs";

/** Số sao (0–4) thể hiện mức độ nhớ của một từ */
export function Stars({ box }: { box: number }) {
  const n = Math.min(box, MASTERED_BOX);
  return (
    <span aria-label={`${n}/${MASTERED_BOX} sao`} className="tracking-tighter">
      {"⭐".repeat(n)}
      <span className="opacity-20">{"⭐".repeat(MASTERED_BOX - n)}</span>
    </span>
  );
}
