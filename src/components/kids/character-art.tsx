import type { CharacterId } from "@/lib/kid-settings";

/**
 * Hình 3 nhân vật (SVG tự vẽ). Chuyển động điều khiển bằng class CSS trên thẻ <svg> (xem globals.css):
 *   .is-talking  miệng mấp máy      .is-happy  nhảy vui      .is-sad  nghiêng đầu, miệng buồn
 * Mắt luôn chớp nhẹ.
 */

const SKIN = "#fbd9bd";
const CHEEK = "#f8a5b5";

function Face({ eyeY = 100 }: { eyeY?: number }) {
  return (
    <g>
      <g className="char-eyes">
        <ellipse cx="80" cy={eyeY} rx="7" ry="9" fill="#2a2a2a" />
        <ellipse cx="120" cy={eyeY} rx="7" ry="9" fill="#2a2a2a" />
        <circle cx="82.5" cy={eyeY - 3} r="2.4" fill="#fff" />
        <circle cx="122.5" cy={eyeY - 3} r="2.4" fill="#fff" />
      </g>
      <ellipse cx="66" cy={eyeY + 17} rx="10" ry="6" fill={CHEEK} opacity="0.75" />
      <ellipse cx="134" cy={eyeY + 17} rx="10" ry="6" fill={CHEEK} opacity="0.75" />
      <path className="char-mouth-smile" d={`M89 ${eyeY + 22} Q100 ${eyeY + 33} 111 ${eyeY + 22}`} stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path className="char-mouth-sad" d={`M90 ${eyeY + 30} Q100 ${eyeY + 22} 110 ${eyeY + 30}`} stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g className="char-mouth-open">
        <ellipse cx="100" cy={eyeY + 27} rx="10" ry="8" fill="#8a2f2f" />
        <ellipse cx="100" cy={eyeY + 31} rx="6" ry="3.5" fill="#f87171" />
      </g>
    </g>
  );
}

/** Hoa 5 cánh (hoa đào / hoa anh đào) */
function Blossom({ x, y, r, petal, center = "#fde047", notch = false }: {
  x: number; y: number; r: number; petal: string; center?: string; notch?: boolean;
}) {
  const petals = [0, 72, 144, 216, 288].map((deg) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { cx: x + Math.cos(rad) * r, cy: y + Math.sin(rad) * r, deg };
  });
  return (
    <g>
      {petals.map((p) =>
        notch ? (
          // cánh hoa anh đào có khía ở đầu
          <path
            key={p.deg}
            d={`M0 0 C ${-r * 0.9} ${-r * 0.6}, ${-r * 0.7} ${-r * 1.7}, ${-r * 0.2} ${-r * 1.7} L0 ${-r * 1.45} L${r * 0.2} ${-r * 1.7} C ${r * 0.7} ${-r * 1.7}, ${r * 0.9} ${-r * 0.6}, 0 0Z`}
            transform={`translate(${x} ${y}) rotate(${p.deg})`}
            fill={petal}
          />
        ) : (
          <circle key={p.deg} cx={p.cx} cy={p.cy} r={r * 0.85} fill={petal} />
        ),
      )}
      <circle cx={x} cy={y} r={r * 0.45} fill={center} />
    </g>
  );
}

/** Cờ Mỹ nhỏ in trên áo Kevin (13 sọc đỏ trắng, góc xanh có sao) */
function UsFlag({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 0.6;
  const sh = h / 13;
  const cw = w * 0.42;
  const ch = sh * 7;
  return (
    <g>
      <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} rx="3" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={x} y={y + i * 2 * sh} width={w} height={sh} fill="#dc2626" />
      ))}
      <rect x={x} y={y} width={cw} height={ch} fill="#1e3a8a" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((k) => (
          <circle key={`${r}${k}`} cx={x + cw * (0.2 + k * 0.3) + (r % 2) * cw * 0.1} cy={y + ch * (0.22 + r * 0.28)} r={0.8} fill="#fff" />
        )),
      )}
    </g>
  );
}

function Kevin() {
  return (
    <>
      {/* chân, giày */}
      <rect x="80" y="214" width="14" height="20" rx="6" fill={SKIN} />
      <rect x="106" y="214" width="14" height="20" rx="6" fill={SKIN} />
      <ellipse cx="86" cy="236" rx="14" ry="7" fill="#ef4444" />
      <ellipse cx="114" cy="236" rx="14" ry="7" fill="#ef4444" />
      {/* quần short */}
      <path d="M68 196 H132 V218 H104 L100 210 L96 218 H68Z" fill="#1e3a8a" />
      {/* tay */}
      <g className="char-arm-left"><rect x="44" y="152" width="18" height="46" rx="9" fill={SKIN} /></g>
      <g className="char-arm-right"><rect x="138" y="152" width="18" height="46" rx="9" fill={SKIN} /></g>
      {/* áo phông */}
      <path d="M62 150 Q100 140 138 150 L146 172 L134 176 V202 H66 V176 L54 172Z" fill="#3b82f6" />
      <UsFlag x={83} y={162} w={34} />
      {/* đầu */}
      <g className="char-head">
        <circle cx="42" cy="104" r="11" fill={SKIN} />
        <circle cx="158" cy="104" r="11" fill={SKIN} />
        <circle cx="100" cy="94" r="60" fill={SKIN} />
        <Face />
        {/* tóc nâu dựng */}
        <path d="M40 96 Q36 30 100 28 Q164 30 160 96 Q152 70 140 66 L134 80 L124 62 L112 78 L100 58 L88 78 L76 62 L66 80 Q52 72 40 96Z" fill="#8b5a2b" />
        <path d="M96 30 Q104 14 116 18 Q106 22 104 32Z" fill="#8b5a2b" />
      </g>
    </>
  );
}

function Mai() {
  return (
    <>
      {/* tóc dài phía sau */}
      <g className="char-head">
        <path d="M44 100 Q40 160 58 196 L142 196 Q160 160 156 100Z" fill="#1f1f1f" />
      </g>
      {/* quần trắng, giày */}
      <rect x="82" y="212" width="14" height="22" rx="5" fill="#fafafa" stroke="#e5e7eb" />
      <rect x="104" y="212" width="14" height="22" rx="5" fill="#fafafa" stroke="#e5e7eb" />
      <ellipse cx="88" cy="236" rx="12" ry="6" fill="#db2777" />
      <ellipse cx="112" cy="236" rx="12" ry="6" fill="#db2777" />
      {/* tay áo dài */}
      <g className="char-arm-left"><path d="M60 150 L44 196 Q50 202 58 198 L72 160Z" fill="#f9a8d4" /><circle cx="50" cy="200" r="8" fill={SKIN} /></g>
      <g className="char-arm-right"><path d="M140 150 L156 196 Q150 202 142 198 L128 160Z" fill="#f9a8d4" /><circle cx="150" cy="200" r="8" fill={SKIN} /></g>
      {/* áo dài hồng: thân dài, xẻ tà */}
      <path d="M68 148 Q100 138 132 148 L138 222 Q120 226 104 222 L100 198 L96 222 Q80 226 62 222Z" fill="#f9a8d4" />
      <rect x="90" y="140" width="20" height="12" rx="4" fill="#f472b6" />
      {/* cành hoa đào */}
      <path d="M72 214 Q84 188 100 182 M86 198 Q78 186 80 176 M100 182 Q116 176 124 164" stroke="#92400e" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Blossom x={80} y={176} r={4.5} petal="#ec4899" />
      <Blossom x={100} y={182} r={5} petal="#ec4899" />
      <Blossom x={124} y={164} r={4.5} petal="#ec4899" />
      <Blossom x={116} y={204} r={4} petal="#ec4899" />
      <Blossom x={72} y={214} r={3.5} petal="#ec4899" />
      {/* đầu */}
      <g className="char-head">
        <circle cx="42" cy="104" r="10" fill={SKIN} />
        <circle cx="158" cy="104" r="10" fill={SKIN} />
        <circle cx="100" cy="94" r="60" fill={SKIN} />
        <Face />
        {/* tóc mái + búi tóc */}
        <circle cx="100" cy="30" r="18" fill="#1f1f1f" />
        <path d="M40 100 Q38 32 100 32 Q162 32 160 100 Q150 70 120 62 Q106 76 86 66 Q60 66 40 100Z" fill="#1f1f1f" />
        <Blossom x={136} y={50} r={6} petal="#f472b6" />
      </g>
    </>
  );
}

function Umi() {
  return (
    <>
      {/* tóc bob phía sau */}
      <g className="char-head">
        <path d="M40 96 Q38 140 50 150 L150 150 Q162 140 160 96Z" fill="#111827" />
      </g>
      {/* tất trắng, dép gỗ */}
      <rect x="82" y="214" width="14" height="18" rx="5" fill="#fff" stroke="#e5e7eb" />
      <rect x="104" y="214" width="14" height="18" rx="5" fill="#fff" stroke="#e5e7eb" />
      <rect x="76" y="232" width="24" height="6" rx="3" fill="#a16207" />
      <rect x="100" y="232" width="24" height="6" rx="3" fill="#a16207" />
      {/* tay áo kimono rộng */}
      <g className="char-arm-left"><path d="M66 150 L36 170 L40 210 L64 206 L72 172Z" fill="#fff1f5" stroke="#fbcfe8" strokeWidth="2" /><circle cx="56" cy="210" r="8" fill={SKIN} /></g>
      <g className="char-arm-right"><path d="M134 150 L164 170 L160 210 L136 206 L128 172Z" fill="#fff1f5" stroke="#fbcfe8" strokeWidth="2" /><circle cx="144" cy="210" r="8" fill={SKIN} /></g>
      {/* thân kimono trắng hồng */}
      <path d="M66 148 Q100 140 134 148 L136 218 Q100 224 64 218Z" fill="#fff1f5" stroke="#fbcfe8" strokeWidth="2" />
      {/* cổ áo chéo */}
      <path d="M84 146 L104 182 M116 146 L96 182" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
      {/* đai obi */}
      <rect x="64" y="176" width="72" height="18" fill="#f472b6" />
      <rect x="92" y="174" width="16" height="22" rx="4" fill="#db2777" />
      {/* hoa anh đào */}
      <Blossom x={78} y={206} r={4} petal="#f9a8d4" center="#fff" notch />
      <Blossom x={118} y={208} r={4.5} petal="#f9a8d4" center="#fff" notch />
      <Blossom x={100} y={212} r={3.5} petal="#fbcfe8" center="#fff" notch />
      <Blossom x={50} y={186} r={4} petal="#f9a8d4" center="#fff" notch />
      <Blossom x={150} y={188} r={4} petal="#f9a8d4" center="#fff" notch />
      {/* đầu */}
      <g className="char-head">
        <circle cx="42" cy="106" r="10" fill={SKIN} />
        <circle cx="158" cy="106" r="10" fill={SKIN} />
        <circle cx="100" cy="94" r="60" fill={SKIN} />
        <Face eyeY={102} />
        {/* tóc bob, mái bằng */}
        <path d="M38 110 Q34 30 100 30 Q166 30 162 110 L156 110 Q156 82 146 76 L54 76 Q44 82 44 110Z" fill="#111827" />
        <Blossom x={60} y={56} r={6} petal="#f9a8d4" center="#fde047" notch />
      </g>
    </>
  );
}

export function CharacterArt({ id, className = "" }: { id: CharacterId; className?: string }) {
  return (
    <svg viewBox="0 0 200 244" className={`char ${className}`} aria-hidden="true">
      {id === "kevin" ? <Kevin /> : id === "mai" ? <Mai /> : <Umi />}
    </svg>
  );
}

export const CHARACTER_INFO: Record<CharacterId, { name: string; lang: "en" | "vi" | "ja"; color: string; label: string }> = {
  kevin: { name: "Kevin", lang: "en", color: "#3b82f6", label: "English" },
  mai: { name: "Mai", lang: "vi", color: "#ec4899", label: "Tiếng Việt" },
  umi: { name: "Umi", lang: "ja", color: "#e11d48", label: "日本語" },
};
