"use client";

import { setWordVoice, type Variety } from "./speech";

type V = { voice: string; pitch: number; speakingRate: number; playbackRate: number };

/** Báo cho trình duyệt biết giọng AI đang dùng ở khu người lớn (để tìm đúng file) và giọng chính của người học */
export function WordVoice({ voices, primary, male }: { voices: Partial<Record<Variety, V>>; primary: Variety; male?: Partial<Record<Variety, V>> }) {
  setWordVoice(voices, primary, male);
  return null;
}
