"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Tri } from "@/content/kids";
import { activeCharacters, type CharacterId, type KidSettings } from "@/lib/kid-settings";
import { CHARACTER_INFO } from "./character-art";
import { sfx as sounds } from "./sfx";
import { speakAs, stopSpeaking } from "./voice";

export type Mood = "idle" | "happy" | "sad";

type Ctx = {
  settings: KidSettings;
  chars: CharacterId[];
  talking: CharacterId | null;
  mood: Partial<Record<CharacterId, Mood>>;
  /** Nhân vật nói câu theo ngôn ngữ của mình */
  say: (c: CharacterId, text: Tri, onEnd?: () => void) => void;
  setMood: (c: CharacterId, m: Mood, ms?: number) => void;
  play: (name: keyof typeof sounds) => void;
  stop: () => void;
};

const KidCtx = createContext<Ctx | null>(null);

export function KidProvider({ settings, children }: { settings: KidSettings; children: React.ReactNode }) {
  const [talking, setTalking] = useState<CharacterId | null>(null);
  const [mood, setMoodState] = useState<Partial<Record<CharacterId, Mood>>>({});
  const timers = useRef<Partial<Record<CharacterId, ReturnType<typeof setTimeout>>>>({});
  const chars = useMemo(() => activeCharacters(settings), [settings]);

  const say = useCallback((c: CharacterId, text: Tri, onEnd?: () => void) => {
    setTalking(c);
    speakAs(c, text[CHARACTER_INFO[c].lang], () => {
      setTalking((t) => (t === c ? null : t));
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

  const value = useMemo(() => ({ settings, chars, talking, mood, say, setMood, play, stop }), [settings, chars, talking, mood, say, setMood, play, stop]);
  return <KidCtx.Provider value={value}>{children}</KidCtx.Provider>;
}

export function useKid(): Ctx {
  const c = useContext(KidCtx);
  if (!c) throw new Error("useKid phải nằm trong KidProvider");
  return c;
}
