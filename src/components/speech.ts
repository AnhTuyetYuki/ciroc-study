"use client";

import { voiceKey } from "@/lib/kid-voices.mjs";

/**
 * Đọc tiếng Anh ở khu người lớn: ưu tiên file giọng AI (tạo ở Quản lý → Từ vựng),
 * chưa có file thì dùng giọng có sẵn của trình duyệt/điện thoại.
 */

type Voice = { voice: string; pitch: number; speakingRate: number; playbackRate: number };
let VOICE: Voice | null = null;
/** câu không có file giọng AI (khỏi thử lại) */
const missing = new Set<string>();

export function setWordVoice(v: Voice | null) {
  VOICE = v;
}

let player: HTMLAudioElement | null = null;

function deviceSpeak(text: string, rate: number) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  const voices = synth.getVoices().filter((v) => v.lang.replace("_", "-").startsWith("en"));
  const voice =
    voices.find((v) => v.lang.replace("_", "-") === "en-US" && /Samantha|Google|Natural|Aria|Jenny/i.test(v.name)) ??
    voices.find((v) => v.lang.replace("_", "-") === "en-US") ??
    voices[0];
  if (voice) u.voice = voice;
  synth.speak(u);
}

/** rate: tốc độ khi đọc chậm (câu ví dụ); với giọng AI thì nhân vào tốc độ phát */
export function speak(text: string, rate = 0.85) {
  if (typeof window === "undefined" || !text.trim()) return;
  window.speechSynthesis?.cancel();
  player?.pause();
  if (!VOICE || missing.has(text)) return deviceSpeak(text, rate);
  const key = voiceKey(text, VOICE);
  player ??= new Audio();
  const a = player;
  a.onended = null;
  a.ontimeupdate = null;
  let failed = false;
  const fail = () => {
    if (failed || a.src.indexOf(key) < 0) return;
    failed = true;
    missing.add(text);
    deviceSpeak(text, rate);
  };
  a.onerror = fail;
  a.src = `/media/audio/words/${key}.mp3`;
  a.playbackRate = VOICE.playbackRate * (rate < 0.85 ? 0.9 : 1);
  a.play().catch((e: Error) => {
    if (e.name !== "AbortError") fail();
  });
}

/** Dừng mọi giọng đang đọc */
export function stopSpeech() {
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel();
  player?.pause();
}

/**
 * Đọc một câu và báo vị trí đang đọc (để tô sáng chữ). Gọi onEnd khi đọc xong (kể cả khi lỗi).
 * Giọng AI: ước lượng vị trí theo thời gian đã phát; giọng của máy: theo sự kiện từng từ.
 * Trả về hàm dừng.
 */
export function playLine(text: string, opts: { rate?: number; onChar?: (i: number) => void; onEnd?: () => void }): () => void {
  const rate = opts.rate ?? 1;
  let stopped = false;
  let ended = false;
  const end = () => {
    if (ended || stopped) return;
    ended = true;
    opts.onEnd?.();
  };
  const device = () => {
    if (!("speechSynthesis" in window)) return end();
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.9 * rate;
    const voices = synth.getVoices().filter((v) => v.lang.replace("_", "-").startsWith("en-US"));
    const voice = voices.find((v) => /Samantha|Google|Natural|Aria|Jenny/i.test(v.name)) ?? voices[0];
    if (voice) u.voice = voice;
    u.onboundary = (e) => !stopped && opts.onChar?.(e.charIndex);
    u.onend = end;
    u.onerror = end;
    synth.speak(u);
  };
  if (typeof window === "undefined" || !text.trim()) {
    end();
    return () => {};
  }
  window.speechSynthesis?.cancel();
  player?.pause();
  if (!VOICE || missing.has(text)) {
    device();
  } else {
    const key = voiceKey(text, VOICE);
    const a = (player ??= new Audio());
    let failed = false;
    const fail = () => {
      if (failed || stopped) return;
      failed = true;
      missing.add(text);
      device();
    };
    a.onerror = fail;
    a.onended = end;
    a.ontimeupdate = () => {
      if (stopped || !a.duration || !isFinite(a.duration)) return;
      // giọng AI thường có khoảng lặng ngắn ở đầu và cuối
      const f = Math.min(1, Math.max(0, (a.currentTime - 0.15) / Math.max(0.3, a.duration - 0.35)));
      opts.onChar?.(Math.floor(f * text.length));
    };
    a.src = `/media/audio/words/${key}.mp3`;
    a.playbackRate = VOICE.playbackRate * rate;
    a.play().catch((e: Error) => {
      if (e.name !== "AbortError") fail();
    });
  }
  return () => {
    stopped = true;
    stopSpeech();
    if (player) {
      player.onended = null;
      player.ontimeupdate = null;
    }
  };
}

// Một số trình duyệt nạp danh sách giọng đọc chậm
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
}
