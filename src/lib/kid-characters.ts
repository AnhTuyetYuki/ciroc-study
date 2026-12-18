import "server-only";
import { defaultPhrases, PHRASE_KEYS, type CharacterPhrases } from "@/content/kids";
import { db } from "./db";
import { CHARACTER_IDS, type CharacterId } from "./kid-settings";
import { VOICES, type VoiceConfig } from "./kid-voices.mjs";

/** Giọng và câu nói chung của Kevin, Lily, Mai, Umi (sửa ở Quản lý → Nhân vật; chưa sửa thì dùng mặc định trong code) */
export type CharacterConfig = { voice: VoiceConfig; phrases: CharacterPhrases };

type Row = { id: string; voice: string | null; phrases: string | null };

function parse<T>(raw: string | null): Partial<T> {
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getCharacters(): Record<CharacterId, CharacterConfig> {
  const rows = new Map((db().prepare("SELECT id, voice, phrases FROM kid_characters").all() as Row[]).map((r) => [r.id, r]));
  return Object.fromEntries(
    CHARACTER_IDS.map((c) => {
      const r = rows.get(c);
      const v = parse<VoiceConfig>(r?.voice ?? null);
      const p = parse<CharacterPhrases>(r?.phrases ?? null);
      const def = defaultPhrases(c);
      const phrases = Object.fromEntries(PHRASE_KEYS.map((k) => [k, typeof p[k] === "string" ? p[k] : def[k]])) as CharacterPhrases;
      // ngôn ngữ của nhân vật không đổi
      const voice: VoiceConfig = { ...VOICES[c], ...v, lang: VOICES[c].lang, languageCode: VOICES[c].languageCode };
      return [c, { voice, phrases }];
    }),
  ) as Record<CharacterId, CharacterConfig>;
}

export function saveCharacterVoice(c: CharacterId, v: Pick<VoiceConfig, "voice" | "pitch" | "speakingRate" | "playbackRate">) {
  db()
    .prepare("INSERT INTO kid_characters (id, voice) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET voice = excluded.voice")
    .run(c, JSON.stringify(v));
}

export function saveCharacterPhrases(c: CharacterId, p: CharacterPhrases) {
  db()
    .prepare("INSERT INTO kid_characters (id, phrases) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET phrases = excluded.phrases")
    .run(c, JSON.stringify(p));
}

/** Quay về giọng hoặc câu nói mặc định */
export function resetCharacter(c: CharacterId, part: "voice" | "phrases") {
  db().prepare(`UPDATE kid_characters SET ${part === "voice" ? "voice" : "phrases"} = NULL WHERE id = ?`).run(c);
}
