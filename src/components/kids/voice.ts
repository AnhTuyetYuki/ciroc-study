"use client";

import { audioKey, VOICES, type VoiceConfig } from "@/lib/kid-voices.mjs";
import { CHARACTER_IDS, type CharacterId } from "@/lib/kid-settings";

/**
 * Giọng của từng nhân vật:
 *  1. Giọng AI tạo sẵn (file MP3: đi kèm code qua `npm run tts:build`, hoặc tạo khi lưu ở trang quản lý), nếu câu đó đã có file.
 *  2. Nếu chưa có file hoặc phát lỗi: giọng đọc có sẵn của máy, nâng cao độ cho giống trẻ con.
 *   Kevin: bé trai, tiếng Anh-Mỹ   Lily: bé gái, tiếng Anh-Anh   Mai: bé gái, tiếng Việt   Umi: bé gái, tiếng Nhật
 * Máy có nhiều giọng thì chọn theo thứ tự ưu tiên dưới đây (tên giọng trên iPhone/Mac, Windows, Chrome).
 * Kevin ưu tiên giọng trẻ em (Junior trên Mac) rồi giọng nam; Mai, Umi ưu tiên giọng nữ.
 */
const LANG: Record<CharacterId, string> = { kevin: "en-US", lily: "en-GB", mai: "vi-VN", umi: "ja-JP" };
const PITCH: Record<CharacterId, number> = { kevin: 1.5, lily: 1.6, mai: 1.6, umi: 1.45 };
const RATE: Record<CharacterId, number> = { kevin: 0.95, lily: 0.95, mai: 0.95, umi: 0.95 };
const PREFERRED: Record<CharacterId, RegExp[]> = {
  kevin: [/Junior/i, /Aaron|Fred|Daniel|Alex\b|Rishi/i, /Google US English Male|Guy|Andrew|Brian|Christopher|Eric|Roger|Steffan|David|Mark/i, /Male/i],
  lily: [/Maisie/i, /Kate|Serena|Stephanie|Martha|Flo\b/i, /Libby|Sonia|Hazel|Susan/i, /Google UK English Female/i],
  mai: [/Linh/i, /HoaiMy/i, /Google Tiếng Việt|Google Vietnamese/i],
  umi: [/Kyoko|O-ren/i, /Nanami|Aoi|Mayu|Shiori/i, /Haruka|Ayumi/i, /Google 日本語/i],
};
/** Giọng nam/người lớn không nên dùng cho bé gái (nếu máy còn giọng khác) */
const AVOID: Partial<Record<CharacterId, RegExp>> = {
  kevin: /Samantha|Zira|Aria|Jenny|Ana\b|Female|Karen|Moira|Tessa|Victoria/i,
  lily: /Daniel|Arthur|Oliver|George|Ryan|Thomas|Rishi|Male/i,
  mai: /\bAn\b|NamMinh|Male/i,
  umi: /Otoya|Keita|Ichiro|Hattori|Male/i,
};

function pickVoice(c: CharacterId): SpeechSynthesisVoice | undefined {
  const all = voicesFor(LANG[c]);
  // Kevin (Mỹ) và Lily (Anh): ưu tiên giọng đúng vùng
  const exact = all.filter((v) => v.lang.replace("_", "-").toLowerCase() === LANG[c].toLowerCase());
  const list = exact.length ? exact : all;
  for (const re of PREFERRED[c]) {
    const v = list.find((x) => re.test(x.name));
    if (v) return v;
  }
  const ok = list.filter((x) => !AVOID[c]?.test(x.name));
  return ok.find((v) => v.lang.replace("_", "-") === LANG[c]) ?? ok[0] ?? list[0];
}

function synth(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
}

function voicesFor(lang: string): SpeechSynthesisVoice[] {
  const prefix = lang.slice(0, 2);
  return (synth()?.getVoices() ?? []).filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(prefix));
}

export function hasVoice(c: CharacterId): boolean {
  return voicesFor(LANG[c]).length > 0;
}

/** Tên giọng đang dùng cho nhân vật (hiện trong cài đặt) */
export function voiceName(c: CharacterId): string | undefined {
  return pickVoice(c)?.name;
}

const emptySets = () => Object.fromEntries(CHARACTER_IDS.map((c) => [c, new Set<string>()])) as Record<CharacterId, Set<string>>;
let AI_FILES: Record<CharacterId, Set<string>> = emptySets();
let AI_VOICES: Record<CharacterId, VoiceConfig> = VOICES;
let lastList: unknown;

/** Danh sách câu có giọng AI và giọng đang dùng (server gửi xuống, xem KidProvider) */
export function setAiAudio(list: Record<CharacterId, string[]>, voices: Record<CharacterId, VoiceConfig>) {
  AI_VOICES = voices;
  if (list === lastList) return;
  lastList = list;
  AI_FILES = Object.fromEntries(CHARACTER_IDS.map((c) => [c, new Set(list[c] ?? [])])) as Record<CharacterId, Set<string>>;
}

/** Số câu có giọng AI của nhân vật (hiện trong cài đặt) */
export function aiVoiceCount(c: CharacterId): number {
  return AI_FILES[c].size;
}

/** Tên giọng AI của nhân vật */
export function aiVoiceName(c: CharacterId): string {
  return AI_VOICES[c].voice;
}

function aiUrl(c: CharacterId, text: string): string | null {
  const key = audioKey(c, text, AI_VOICES[c]);
  return AI_FILES[c].has(key) ? `/media/audio/${c}/${key}.mp3` : null;
}

/**
 * Dùng chung một thẻ audio: trên iPhone/iPad, thẻ đã phát một lần sau khi bé chạm
 * thì các lần sau (kể cả câu tự nói sau vài trăm ms) vẫn phát được.
 */
let player: HTMLAudioElement | null = null;
function getPlayer(): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  player ??= new Audio();
  return player;
}

let current: { cancel: () => void } | null = null;

/** Nhân vật nói một câu. onEnd luôn được gọi (kể cả khi máy không có giọng hoặc trình duyệt không báo kết thúc). */
export function speakAs(c: CharacterId, text: string, onEnd?: () => void): void {
  current?.cancel();
  const url = aiUrl(c, text);
  const a = url ? getPlayer() : null;
  if (url && a) {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      a.onended = a.onerror = null;
      onEnd?.();
    };
    // Phòng khi trình duyệt không báo kết thúc
    const timer = setTimeout(finish, 3000 + text.length * 150);
    current = {
      cancel: () => {
        a.pause();
        finish();
      },
    };
    synth()?.cancel();
    a.onended = finish;
    a.onerror = () => {
      // File lỗi: dùng giọng của máy
      if (done) return;
      done = true;
      clearTimeout(timer);
      a.onended = a.onerror = null;
      speakWithDevice(c, text, onEnd);
    };
    a.src = url;
    a.preservesPitch = false;
    (a as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = false;
    a.playbackRate = AI_VOICES[c].playbackRate;
    a.play().then(
      // Một số trình duyệt đặt lại tốc độ khi đổi file
      () => { a.playbackRate = AI_VOICES[c].playbackRate; },
      () => a.onerror?.(new Event("error")),
    );
    return;
  }
  speakWithDevice(c, text, onEnd);
}

function speakWithDevice(c: CharacterId, text: string, onEnd?: () => void): void {
  const s = synth();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    onEnd?.();
  };
  // Phòng khi trình duyệt không gọi onend: ước lượng thời lượng
  const timer = setTimeout(finish, 1200 + text.length * 110);
  current = { cancel: finish };
  if (!s) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANG[c];
  u.pitch = PITCH[c];
  u.rate = RATE[c];
  const voice = pickVoice(c);
  if (voice) u.voice = voice;
  u.onend = finish;
  u.onerror = finish;
  s.speak(u);
}

export function stopSpeaking() {
  current?.cancel();
  player?.pause();
  synth()?.cancel();
}

// Một số trình duyệt nạp danh sách giọng chậm
if (typeof window !== "undefined") synth()?.getVoices();
