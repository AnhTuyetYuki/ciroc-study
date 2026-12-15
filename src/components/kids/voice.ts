"use client";

import type { CharacterId } from "@/lib/kid-settings";

/**
 * Giọng của từng nhân vật = giọng đọc có sẵn của máy, chỉnh cao độ cho giống trẻ con.
 *   Kevin: tiếng Anh   Mai: tiếng Việt   Umi: tiếng Nhật
 */
const LANG: Record<CharacterId, string> = { kevin: "en-US", mai: "vi-VN", umi: "ja-JP" };
const PITCH: Record<CharacterId, number> = { kevin: 1.3, mai: 1.35, umi: 1.4 };
const PREFERRED: Record<CharacterId, RegExp> = {
  kevin: /Samantha|Google US English|Aria|Jenny|Ana|Zira/i,
  mai: /Linh|Google Tiếng Việt|HoaiMy|An\b/i,
  umi: /Kyoko|O-ren|Google 日本語|Nanami|Haruka|Ayumi/i,
};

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

let current: { cancel: () => void } | null = null;

/** Nhân vật nói một câu. onEnd luôn được gọi (kể cả khi máy không có giọng hoặc trình duyệt không báo kết thúc). */
export function speakAs(c: CharacterId, text: string, onEnd?: () => void): void {
  const s = synth();
  current?.cancel();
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
  u.rate = c === "kevin" ? 0.85 : 0.9;
  const list = voicesFor(LANG[c]);
  const voice = list.find((v) => PREFERRED[c].test(v.name)) ?? list.find((v) => v.lang.replace("_", "-") === LANG[c]) ?? list[0];
  if (voice) u.voice = voice;
  u.onend = finish;
  u.onerror = finish;
  s.speak(u);
}

export function stopSpeaking() {
  current?.cancel();
  synth()?.cancel();
}

// Một số trình duyệt nạp danh sách giọng chậm
if (typeof window !== "undefined") synth()?.getVoices();
