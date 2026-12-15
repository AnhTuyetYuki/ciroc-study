"use client";

import { useEffect, useState } from "react";

const COLORS = ["#f43f5e", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899", "#facc15"];

type Piece = { id: number; left: number; dx: number; dur: number; delay: number; color: string };

/** Pháo giấy: đổi `burst` (vd: tăng số) để bắn một lần */
export function Confetti({ burst }: { burst: number }) {
  const [pieces, setPieces] = useState<Piece[]>([]);
  useEffect(() => {
    if (!burst) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPieces(
      Array.from({ length: 40 }, (_, i) => ({
        id: burst * 100 + i,
        left: Math.random() * 100,
        dx: (Math.random() - 0.5) * 30,
        dur: 1.2 + Math.random() * 1.2,
        delay: Math.random() * 0.25,
        color: COLORS[i % COLORS.length],
      })),
    );
    const t = setTimeout(() => setPieces([]), 2800);
    return () => clearTimeout(t);
  }, [burst]);
  return (
    <>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{ left: `${p.left}vw`, background: p.color, animationDelay: `${p.delay}s`, ["--dx" as string]: `${p.dx}vw`, ["--dur" as string]: `${p.dur}s` }}
        />
      ))}
    </>
  );
}
