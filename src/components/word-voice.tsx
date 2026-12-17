"use client";

import { setWordVoice } from "./speech";

/** Báo cho trình duyệt biết giọng AI đang dùng ở khu người lớn (để tìm đúng file) */
export function WordVoice({ voice }: { voice: { voice: string; pitch: number; speakingRate: number; playbackRate: number } | null }) {
  setWordVoice(voice);
  return null;
}
