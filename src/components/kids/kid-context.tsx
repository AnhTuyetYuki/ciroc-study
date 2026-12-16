"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Tri } from "@/content/kids";
import { activeCharacters, type CharacterId, type KidSettings } from "@/lib/kid-settings";
import { CHARACTER_INFO } from "./character-art";
import { sfx as sounds } from "./sfx";
import { setAiAudio, speakAs, stopSpeaking } from "./voice";

export type Mood = "idle" | "happy" | "sad";

type Ctx = {
  settings: KidSettings;
  chars: CharacterId[];
  talking: CharacterId | null;
  /** Câu nhân vật đang (vừa) nói, để hiện phụ đề */
  caption: { c: CharacterId; text: string } | null;
  mood: Partial<Record<CharacterId, Mood>>;
  /** Nhân vật nói câu theo ngôn ngữ của mình */
  say: (c: CharacterId, text: Tri, onEnd?: () => void) => void;
  setMood: (c: CharacterId, m: Mood, ms?: number) => void;
  play: (name: keyof typeof sounds) => void;
  stop: () => void;
};

const KidCtx = createContext<Ctx | null>(null);

export function KidProvider({ settings, audio, children }: { settings: KidSettings; audio: Record<CharacterId, string[]>; children: React.ReactNode }) {
  // Danh sách câu có giọng AI: cập nhật ngay khi server gửi bản mới (trước khi nhân vật nói)
  setAiAudio(audio);
  const [talking, setTalking] = useState<CharacterId | null>(null);
  const [caption, setCaption] = useState<{ c: CharacterId; text: string } | null>(null);
  const captionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [mood, setMoodState] = useState<Partial<Record<CharacterId, Mood>>>({});
  const timers = useRef<Partial<Record<CharacterId, ReturnType<typeof setTimeout>>>>({});
  const chars = useMemo(() => activeCharacters(settings), [settings]);

  const say = useCallback((c: CharacterId, text: Tri, onEnd?: () => void) => {
    const line = text[CHARACTER_INFO[c].lang];
    setTalking(c);
    clearTimeout(captionTimer.current);
    const mine = { c, text: line };
    setCaption(mine);
    speakAs(c, line, () => {
      setTalking((t) => (t === c ? null : t));
      // Giữ phụ đề thêm một chút cho bố mẹ kịp đọc
      captionTimer.current = setTimeout(() => setCaption((x) => (x === mine ? null : x)), 1800);
      onEnd?.();
    });
  }, []);

  const setMood = useCallback((c: CharacterId, m: Mood, ms = 1600) => {
    clearTimeout(timers.current[c]);
    setMoodState((s) => ({ ...s, [c]: m }));
    if (m !== "idle") timers.current[c] = setTimeout(() => setMoodState((s) => ({ ...s, [c]: "idle" })), ms);
  }, []);

  const play = useCallback((name: keyof typeof sounds) => {
    if (settings.sfx) sounds[name]();
  }, [settings.sfx]);

  const stop = useCallback(() => {
    stopSpeaking();
    setTalking(null);
  }, []);

  const value = useMemo(
    () => ({ settings, chars, talking, caption, mood, say, setMood, play, stop }),
    [settings, chars, talking, caption, mood, say, setMood, play, stop],
  );
  return <KidCtx.Provider value={value}>{children}</KidCtx.Provider>;
}

export function useKid(): Ctx {
  const c = useContext(KidCtx);
  if (!c) throw new Error("useKid phải nằm trong KidProvider");
  return c;
}
