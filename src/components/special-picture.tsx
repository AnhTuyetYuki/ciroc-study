import type { ShapeName, SpecialPicture } from "@/content/kids";

/** Hình vẽ bằng SVG cho những thứ không có emoji: ô số, đồng hồ, hình khối, tờ lịch */
const NUM_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e"];

const SHAPE_COLOR: Record<ShapeName, string> = {
  circle: "#ef4444",
  square: "#3b82f6",
  triangle: "#22c55e",
  rectangle: "#f97316",
  star: "#eab308",
  heart: "#ec4899",
  oval: "#8b5cf6",
  diamond: "#06b6d4",
};

function shapePath(s: ShapeName) {
  switch (s) {
    case "circle":
      return <circle cx="50" cy="50" r="40" />;
    case "square":
      return <rect x="12" y="12" width="76" height="76" rx="6" />;
    case "triangle":
      return <path d="M50 10 L92 86 L8 86 Z" strokeLinejoin="round" />;
    case "rectangle":
      return <rect x="4" y="26" width="92" height="48" rx="6" />;
    case "star":
      return <path d="M50 6 L61.8 36.5 L94 38 L68.5 58.5 L77.5 90 L50 72 L22.5 90 L31.5 58.5 L6 38 L38.2 36.5 Z" strokeLinejoin="round" />;
    case "heart":
      return <path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" />;
    case "oval":
      return <ellipse cx="50" cy="50" rx="46" ry="30" />;
    case "diamond":
      return <path d="M50 4 L90 50 L50 96 L10 50 Z" strokeLinejoin="round" />;
  }
}

export function SpecialPictureSvg({ p, className = "", label }: { p: SpecialPicture; className?: string; label?: string }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  const cls = `inline-block select-none ${className}`;
  if (p.kind === "num") {
    const color = NUM_COLORS[+p.n % NUM_COLORS.length];
    return (
      <svg viewBox="0 0 100 100" className={cls} {...a11y}>
        <rect x="4" y="4" width="92" height="92" rx="18" fill={color} />
        <rect x="4" y="4" width="92" height="46" rx="18" fill="#fff" opacity="0.15" />
        <text x="50" y="52" textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight="800" fontFamily="system-ui, sans-serif" fontSize={p.n.length > 2 ? 40 : 56}>
          {p.n}
        </text>
      </svg>
    );
  }
  if (p.kind === "cal") {
    return (
      <svg viewBox="0 0 100 100" className={cls} {...a11y}>
        <rect x="8" y="10" width="84" height="82" rx="12" fill="#fff" stroke="#cbd5e1" strokeWidth="3" />
        <path d="M8 22 a12 12 0 0 1 12 -12 h60 a12 12 0 0 1 12 12 v10 h-84 Z" fill="#ef4444" />
        <rect x="26" y="4" width="8" height="16" rx="4" fill="#475569" />
        <rect x="66" y="4" width="8" height="16" rx="4" fill="#475569" />
        <text x="50" y="64" textAnchor="middle" dominantBaseline="central" fill="#1e293b" fontWeight="800" fontFamily="system-ui, sans-serif" fontSize="44">
          {p.n}
        </text>
      </svg>
    );
  }
  if (p.kind === "shape") {
    return (
      <svg viewBox="0 0 100 100" className={cls} {...a11y}>
        <g fill={SHAPE_COLOR[p.shape]} stroke="#0f172a" strokeOpacity="0.15" strokeWidth="3">
          {shapePath(p.shape)}
        </g>
      </svg>
    );
  }
  // đồng hồ
  const hourDeg = ((p.h % 12) + p.m / 60) * 30;
  const minDeg = p.m * 6;
  return (
    <svg viewBox="0 0 100 100" className={cls} {...a11y}>
      <circle cx="50" cy="50" r="46" fill="#fff" stroke="#3b82f6" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="50" y1="9" x2="50" y2={i % 5 ? 12 : 15} stroke="#94a3b8" strokeWidth={i % 5 ? 1 : 2.5} strokeLinecap="round" transform={`rotate(${i * 6} 50 50)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const r = 29;
        const ang = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={50 + r * Math.sin(ang)} y={50 - r * Math.cos(ang)} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fill="#334155" fontFamily="system-ui, sans-serif">
            {n}
          </text>
        );
      })}
      <line x1="50" y1="50" x2="50" y2="27" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hourDeg} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="16" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${minDeg} 50 50)`} />
      <circle cx="50" cy="50" r="4" fill="#1e293b" />
    </svg>
  );
}
