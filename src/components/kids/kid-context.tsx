"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { phraseLine, type CharacterPhrases, type PhraseKey, type Tri } from "@/content/kids";
import type { VoiceConfig } from "@/lib/kid-voices.mjs";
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
  /** Nhân vật nói câu theo ngôn ngữ của mình. Câu rỗng: không nói (onEnd vẫn được gọi). Trả về true nếu có nói. */
  say: (c: CharacterId, text: Tri, onEnd?: () => void) => boolean;
  /** Câu nói chung (sửa ở Quản lý → Nhân vật). Để trống: im lặng, không cử động. name: tên đồ vật cho câu khen. */
  sayPhrase: (c: CharacterId, key: PhraseKey, onEnd?: () => void, name?: Tri) => boolean;
  /** Nhân vật có câu này không (để quyết định có cử động hay không) */
  hasPhrase: (c: CharacterId, key: PhraseKey) => boolean;
  setMood: (c: CharacterId, m: Mood, ms?: number) => void;
  /** Chơi xong: các bạn có câu "Chơi xong" vui mừng, bạn đầu tiên nói câu đó */
  cheer: () => void;
  play: (name: keyof typeof sounds) => void;
  stop: () => void;
};

const KidCtx = createContext<Ctx | null>(null);

export type CharacterSetup = { voice: VoiceConfig; phrases: CharacterPhrases };

export function KidProvider({
  settings,
  audio,
  characters,
  children,
}: {
  settings: KidSettings;
  audio: Record<CharacterId, string[]>;
  characters: Record<CharacterId, CharacterSetup>;
  children: React.ReactNode;
}) {
  // Danh sách câu có giọng AI: cập nhật ngay khi server gửi bản mới (trước khi nhân vật nói)
  setAiAudio(audio, { kevin: characters.kevin.voice, mai: characters.mai.voice, umi: characters.umi.voice });
  const [talking, setTalking] = useState<CharacterId | null>(null);
  const [caption, setCaption] = useState<{ c: CharacterId; text: string } | null>(null);
  const captionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [mood, setMoodState] = useState<Partial<Record<CharacterId, Mood>>>({});
  const timers = useRef<Partial<Record<CharacterId, ReturnType<typeof setTimeout>>>>({});
  const chars = useMemo(() => activeCharacters(settings), [settings]);

  const speak = useCallback((c: CharacterId, line: string, onEnd?: () => void): boolean => {
    if (!line.trim()) {
      if (onEnd) setTimeout(onEnd, 0);
      return false;
    }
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
    return true;
  }, []);

  const say = useCallback((c: CharacterId, text: Tri, onEnd?: () => void) => speak(c, text[CHARACTER_INFO[c].lang] ?? "", onEnd), [speak]);

  const sayPhrase = useCallback(
    (c: CharacterId, key: PhraseKey, onEnd?: () => void, name?: Tri) =>
      speak(c, phraseLine(characters[c].phrases, key, name?.[CHARACTER_INFO[c].lang]), onEnd),
    [speak, characters],
  );

  const hasPhrase = useCallback((c: CharacterId, key: PhraseKey) => !!characters[c].phrases[key]?.trim(), [characters]);

  const setMood = useCallback((c: CharacterId, m: Mood, ms = 1600) => {
    clearTimeout(timers.current[c]);
    setMoodState((s) => ({ ...s, [c]: m }));
    if (m !== "idle") timers.current[c] = setTimeout(() => setMoodState((s) => ({ ...s, [c]: "idle" })), ms);
  }, []);

  const cheer = useCallback(() => {
    const who = chars.filter((x) => hasPhrase(x, "finished"));
    who.forEach((x) => setMood(x, "happy", 3000));
    if (who[0]) sayPhrase(who[0], "finished");
  }, [chars, hasPhrase, setMood, sayPhrase]);

  const play = useCallback((name: keyof typeof sounds) => {
    if (settings.sfx) sounds[name]();
  }, [settings.sfx]);

  const stop = useCallback(() => {
    stopSpeaking();
    setTalking(null);
  }, []);

  const value = useMemo(
    () => ({ settings, chars, talking, caption, mood, say, sayPhrase, hasPhrase, setMood, cheer, play, stop }),
    [settings, chars, talking, caption, mood, say, sayPhrase, hasPhrase, setMood, cheer, play, stop],
  );
  return <KidCtx.Provider value={value}>{children}</KidCtx.Provider>;
}

export function useKid(): Ctx {
  const c = useContext(KidCtx);
  if (!c) throw new Error("useKid phải nằm trong KidProvider");
  return c;
}
