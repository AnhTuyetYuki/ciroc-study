import "server-only";
import fs from "node:fs";
import path from "node:path";
import { characterLines, type CharacterPhrases } from "@/content/kids";
import { getCharacters } from "./kid-characters";
import { listKidCategories } from "./kid-content";
import { CHARACTER_IDS, type CharacterId } from "./kid-settings";
import { ADULT_VOICE, ADULT_VOICE_M, ADULT_VOICE_UK, ADULT_VOICE_UK_M, audioKey, voiceKey, type VoiceConfig } from "./kid-voices.mjs";
import { exampleFor, wordFor, type Variety } from "@/content/accent";
import { db } from "./db";
import { dialogueLines, grammarLines, readingLines, type Who } from "@/content/lesson-parse";
import { listDialogues, listGrammar, listReadings } from "./lessons";
import { listIpa, listLevels, listPairs } from "./vocab";
import { audioDataDir, audioPublicDir, wordsAudioDir } from "./media";
import { getT } from "@/lib/i18n-server";

/**
 * Giọng AI phía server: tạo file cho câu mới khi lưu ở trang quản lý (nội dung, nhân vật).
 * Cần GOOGLE_TTS_KEY (key chỉ cho Cloud Text-to-Speech API) trong môi trường của server.
 */

export function ttsConfigured(): boolean {
  return !!process.env.GOOGLE_TTS_KEY;
}

function listKeys(dir: string): string[] {
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4));
  } catch {
    return [];
  }
}

/** Các câu đã có giọng AI (file đi kèm code + file tạo ở trang quản lý) */
export function availableAudio(): Record<CharacterId, string[]> {
  return Object.fromEntries(
    CHARACTER_IDS.map((c) => [c, [...new Set([...listKeys(path.join(audioPublicDir(), c)), ...listKeys(path.join(audioDataDir(), c))])]]),
  ) as Record<CharacterId, string[]>;
}

type Job = { c: CharacterId; text: string; key: string; voice: VoiceConfig };

/** Câu còn thiếu giọng AI (mọi câu của khu bé, theo giọng và câu nói đang dùng) */
export function missingAudio(only?: CharacterId): Job[] {
  const chars = getCharacters();
  const lines = characterLines(
    listKidCategories({ includeHidden: true }),
    Object.fromEntries(CHARACTER_IDS.map((c) => [c, chars[c].phrases])) as Record<CharacterId, CharacterPhrases>,
  );
  const have = availableAudio();
  const out: Job[] = [];
  for (const c of CHARACTER_IDS) {
    if (only && c !== only) continue;
    const set = new Set(have[c]);
    for (const text of lines[c]) {
      const key = audioKey(c, text, chars[c].voice);
      if (!set.has(key)) out.push({ c, text, key, voice: chars[c].voice });
    }
  }
  return out;
}

/** Gọi Google tạo một câu (dùng cả cho nút nghe thử) */
export async function synthesize(v: Pick<VoiceConfig, "languageCode" | "voice" | "pitch" | "speakingRate">, text: string): Promise<Buffer> {
  const audioConfig: Record<string, unknown> = { audioEncoding: "MP3", speakingRate: v.speakingRate };
  if (v.pitch) audioConfig.pitch = v.pitch;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: { "X-Goog-Api-Key": process.env.GOOGLE_TTS_KEY ?? "", "Content-Type": "application/json" },
      body: JSON.stringify({ input: { text }, voice: { languageCode: v.languageCode, name: v.voice }, audioConfig }),
    });
    const json = (await res.json().catch(() => ({}))) as { audioContent?: string; error?: { message?: string } };
    if (res.ok && json.audioContent) return Buffer.from(json.audioContent, "base64");
    // 429/5xx: chờ rồi thử lại; lỗi khác: dừng
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      continue;
    }
    throw new Error(`${(await getT())("Google trả lỗi", "Google のエラー", "Google error")} ${res.status}: ${json.error?.message ?? res.statusText}`);
  }
}

/** Danh sách giọng Google của một ngôn ngữ */
export async function listGoogleVoices(languageCode: string): Promise<{ name: string; gender: string }[]> {
  if (!ttsConfigured()) return [];
  const res = await fetch(`https://texttospeech.googleapis.com/v1/voices?languageCode=${encodeURIComponent(languageCode)}`, {
    headers: { "X-Goog-Api-Key": process.env.GOOGLE_TTS_KEY ?? "" },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { voices?: { name: string; ssmlGender: string; languageCodes: string[] }[] };
  return (json.voices ?? [])
    .filter((v) => v.languageCodes.includes(languageCode))
    .map((v) => ({ name: v.name, gender: v.ssmlGender }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export type AudioResult = { created: number; missing: number; error?: string };

/** Tạo giọng AI cho các câu còn thiếu (tối đa limit câu mỗi lần) */
export async function ensureAudio(limit = 60, only?: CharacterId): Promise<AudioResult> {
  const jobs = missingAudio(only);
  if (!jobs.length) return { created: 0, missing: 0 };
  if (!ttsConfigured()) return { created: 0, missing: jobs.length, error: (await getT())("Chưa có GOOGLE_TTS_KEY trên server: câu mới dùng giọng của máy.", "サーバーに GOOGLE_TTS_KEY がありません。新しい文は端末の音声で読み上げます。", "GOOGLE_TTS_KEY is not set on the server: new lines use the device voice.") };
  let created = 0;
  let error: string | undefined;
  const queue = jobs.slice(0, limit);
  async function worker() {
    for (let j; (j = queue.shift()) && !error; ) {
      try {
        const audio = await synthesize(j.voice, j.text);
        const dir = path.join(audioDataDir(), j.c);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${j.key}.mp3`), audio);
        created++;
      } catch (e) {
        error = (e as Error).message;
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return { created, missing: jobs.length - created, error };
}

// ── Khu người lớn: từ vựng, câu ví dụ, từ ví dụ IPA, cặp từ (giọng Anh-Mỹ và Anh-Anh) ────────

export type AdultVoice = Pick<VoiceConfig, "lang" | "languageCode" | "voice" | "pitch" | "speakingRate" | "playbackRate">;

/** Giọng nữ (f): mọi câu; giọng nam (m): người nói thứ hai trong hội thoại nghe */
const VOICE_KEY: Record<Who, Record<Variety, string>> = {
  f: { us: "adult_voice", uk: "adult_voice_uk" },
  m: { us: "adult_voice_m", uk: "adult_voice_uk_m" },
};
const VOICE_DEFAULT: Record<Who, Record<Variety, AdultVoice>> = {
  f: { us: ADULT_VOICE, uk: ADULT_VOICE_UK },
  m: { us: ADULT_VOICE_M, uk: ADULT_VOICE_UK_M },
};

export function getAdultVoice(v: Variety = "us", who: Who = "f"): AdultVoice {
  const r = db().prepare("SELECT value FROM app_meta WHERE key = ?").get(VOICE_KEY[who][v]) as { value: string } | undefined;
  let x: Partial<AdultVoice> = {};
  try {
    x = r ? JSON.parse(r.value) : {};
  } catch {}
  const d = VOICE_DEFAULT[who][v];
  return { ...d, ...x, lang: "en", languageCode: d.languageCode } as AdultVoice;
}

export function getAdultVoices(who: Who = "f"): Record<Variety, AdultVoice> {
  return { uk: getAdultVoice("uk", who), us: getAdultVoice("us", who) };
}

export function saveAdultVoice(v: Pick<AdultVoice, "voice" | "pitch" | "speakingRate" | "playbackRate"> | null, variety: Variety = "us", who: Who = "f") {
  if (!v) db().prepare("DELETE FROM app_meta WHERE key = ?").run(VOICE_KEY[who][variety]);
  else
    db()
      .prepare("INSERT INTO app_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .run(VOICE_KEY[who][variety], JSON.stringify(v));
}

/** Mọi câu tiếng Anh của khu người lớn cần giọng đọc, theo giọng (Anh-Anh: từ Anh-Anh, câu ví dụ đổi cách viết) */
export function adultLines(variety: Variety = "us"): string[] {
  const set = new Set<string>();
  const add = (t?: string) => t?.trim() && set.add(t.trim());
  for (const l of listLevels({ includeHidden: true }))
    for (const t of l.topics)
      for (const w of t.words) {
        add(wordFor(w, variety));
        add(exampleFor(w, variety));
      }
  for (const s of listIpa({ includeHidden: true })) {
    if (s.accent && s.accent !== variety) continue;
    for (const e of s.examples) add(e.en);
  }
  for (const p of listPairs({ includeHidden: true })) {
    add(p.a);
    add(p.b);
  }
  for (const l of listGrammar({ includeHidden: true })) grammarLines(l).forEach(add);
  for (const r of listReadings({ includeHidden: true })) readingLines(r).forEach(add);
  for (const d of listDialogues({ includeHidden: true })) dialogueLines(d).f.forEach(add);
  return [...set];
}

/** Câu của người nói giọng nam trong hội thoại nghe */
export function adultMaleLines(): string[] {
  return [...new Set(listDialogues({ includeHidden: true }).flatMap((d) => dialogueLines(d).m.map((x) => x.trim())))].filter(Boolean);
}

type WordJob = { text: string; key: string; variety: Variety; who: Who };

/** Câu còn thiếu giọng AI. Giọng chính (Anh-Anh) trước, rồi Anh-Mỹ. */
export function missingWordAudio(): WordJob[] {
  const have = new Set(listKeys(wordsAudioDir()));
  const out: WordJob[] = [];
  const male = adultMaleLines();
  for (const variety of ["uk", "us"] as Variety[])
    for (const who of ["f", "m"] as Who[]) {
      const v = getAdultVoice(variety, who);
      for (const text of who === "f" ? adultLines(variety) : male) {
        const key = voiceKey(text, v);
        if (!have.has(key)) out.push({ text, key, variety, who });
      }
    }
  return out;
}

export async function ensureWordAudio(limit = 60): Promise<AudioResult> {
  const jobs = missingWordAudio();
  if (!jobs.length) return { created: 0, missing: 0 };
  if (!ttsConfigured()) return { created: 0, missing: jobs.length, error: (await getT())("Chưa có GOOGLE_TTS_KEY trên server: đang dùng giọng của máy.", "サーバーに GOOGLE_TTS_KEY がありません。端末の音声を使っています。", "GOOGLE_TTS_KEY is not set on the server: using the device voice.") };
  const voices = { f: getAdultVoices("f"), m: getAdultVoices("m") };
  let created = 0;
  let error: string | undefined;
  const queue = jobs.slice(0, limit);
  fs.mkdirSync(wordsAudioDir(), { recursive: true });
  async function worker() {
    for (let j; (j = queue.shift()) && !error; ) {
      try {
        fs.writeFileSync(path.join(/*turbopackIgnore: true*/ wordsAudioDir(), `${j.key}.mp3`), await synthesize(voices[j.who][j.variety], j.text));
        created++;
      } catch (e) {
        error = (e as Error).message;
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return { created, missing: jobs.length - created, error };
}
