"use client";

import { voiceKey } from "@/lib/kid-voices.mjs";

/**
 * Đọc tiếng Anh ở khu người lớn: ưu tiên file giọng AI (tạo ở Quản lý → Từ vựng),
 * chưa có file thì dùng giọng có sẵn của trình duyệt/điện thoại.
 */

type Voice = { voice: string; pitch: number; speakingRate: number; playbackRate: number };
export type Variety = "uk" | "us";
export type Who = "f" | "m";
let VOICES: Partial<Record<Variety, Voice>> = {};
/** giọng nam (người nói thứ hai của hội thoại nghe) */
let MALE: Partial<Record<Variety, Voice>> = {};
/** giọng chính của người học (Anh-Anh trừ khi chọn chỉ Anh-Mỹ) */
let PRIMARY: Variety = "uk";
/** câu không có file giọng AI (khỏi thử lại), theo giọng */
const missing = new Set<string>();

export function setWordVoice(v: Partial<Record<Variety, Voice>>, primary: Variety = "uk", male: Partial<Record<Variety, Voice>> = {}) {
  VOICES = v;
  PRIMARY = primary;
  MALE = male;
}

export function primaryVariety(): Variety {
  return PRIMARY;
}

const LANG: Record<Variety, string> = { uk: "en-GB", us: "en-US" };
const DEVICE_PREF: Record<Variety, RegExp> = {
  uk: /Google UK English Female|Serena|Kate|Stephanie|Libby|Sonia|Hazel|Natural/i,
  us: /Samantha|Google|Natural|Aria|Jenny/i,
};
const DEVICE_MALE: Record<Variety, RegExp> = {
  uk: /Google UK English Male|Daniel|Arthur|Oliver|Ryan|George|Thomas/i,
  us: /Alex|Fred|Aaron|Guy|Davis|Tom|Google US English Male/i,
};

function pickDeviceVoice(v: Variety, who: Who = "f"): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices().filter((x) => x.lang.replace("_", "-").startsWith("en"));
  const exact = all.filter((x) => x.lang.replace("_", "-") === LANG[v]);
  if (who === "m") return exact.find((x) => DEVICE_MALE[v].test(x.name)) ?? all.find((x) => DEVICE_MALE[v].test(x.name)) ?? exact[0] ?? all[0];
  return exact.find((x) => DEVICE_PREF[v].test(x.name)) ?? exact[0] ?? all[0];
}

/** Giọng máy cho người nói nam: chọn giọng nam nếu có, không thì hạ cao độ */
function setDeviceVoice(u: SpeechSynthesisUtterance, v: Variety, who: Who) {
  const voice = pickDeviceVoice(v, who);
  if (voice) u.voice = voice;
  if (who === "m" && !(voice && DEVICE_MALE[v].test(voice.name))) u.pitch = 0.6;
}

let player: HTMLAudioElement | null = null;

function deviceSpeak(text: string, rate: number, v: Variety, who: Who = "f") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANG[v];
  u.rate = rate;
  setDeviceVoice(u, v, who);
  synth.speak(u);
}

/**
 * rate: tốc độ khi đọc chậm (câu ví dụ); với giọng AI thì nhân vào tốc độ phát.
 * variety: giọng Anh-Anh / Anh-Mỹ (mặc định: giọng chính của người học).
 */
export function speak(text: string, rate = 0.85, variety: Variety = PRIMARY, who: Who = "f") {
  if (typeof window === "undefined" || !text.trim()) return;
  window.speechSynthesis?.cancel();
  player?.pause();
  const VOICE = who === "m" ? MALE[variety] : VOICES[variety];
  const mkey = `${variety}|${who}|${text}`;
  if (!VOICE || missing.has(mkey)) return deviceSpeak(text, rate, variety, who);
  const key = voiceKey(text, VOICE);
  player ??= new Audio();
  const a = player;
  a.onended = null;
  a.ontimeupdate = null;
  let failed = false;
  const fail = () => {
    if (failed || a.src.indexOf(key) < 0) return;
    failed = true;
    missing.add(mkey);
    deviceSpeak(text, rate, variety, who);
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
export function playLine(text: string, opts: { rate?: number; onChar?: (i: number) => void; onEnd?: () => void; variety?: Variety; who?: Who }): () => void {
  const variety = opts.variety ?? PRIMARY;
  const who = opts.who ?? "f";
  const VOICE = who === "m" ? MALE[variety] : VOICES[variety];
  const mkey = `${variety}|${who}|${text}`;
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
    u.lang = LANG[variety];
    u.rate = 0.9 * rate;
    setDeviceVoice(u, variety, who);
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
  if (!VOICE || missing.has(mkey)) {
    device();
  } else {
    const key = voiceKey(text, VOICE);
    const a = (player ??= new Audio());
    let failed = false;
    const fail = () => {
      if (failed || stopped) return;
      failed = true;
      missing.add(mkey);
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
