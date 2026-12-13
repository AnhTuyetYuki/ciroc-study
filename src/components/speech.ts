"use client";

/** Đọc tiếng Anh bằng giọng có sẵn của trình duyệt/điện thoại (miễn phí, không cần mạng) */
export function speak(text: string, rate = 0.85) {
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

// Một số trình duyệt nạp danh sách giọng đọc chậm
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
}
