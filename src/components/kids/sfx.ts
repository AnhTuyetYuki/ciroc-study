"use client";

/** Âm báo tổng hợp bằng Web Audio (không cần file âm thanh) */
let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "triangle", vol = 0.25) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  /** "đinh đinh đinh" vui */
  correct() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.25));
  },
  /** "bụp" nhẹ nhàng, không làm bé sợ */
  wrong() {
    tone(330, 0, 0.18, "sine", 0.2);
    tone(262, 0.15, 0.25, "sine", 0.2);
  },
  /** tiếng lật thẻ */
  flip() {
    tone(880, 0, 0.06, "square", 0.06);
  },
  /** kèn chiến thắng */
  tada() {
    [523.25, 659.25, 783.99].forEach((f) => tone(f, 0, 0.18));
    [659.25, 783.99, 1046.5].forEach((f) => tone(f, 0.2, 0.6));
  },
};
