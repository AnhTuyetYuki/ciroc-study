import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Tri } from "@/content/kids";
import { CHARACTER_IDS, type CharacterId } from "./kid-settings";
import { audioKey, VOICES } from "./kid-voices.mjs";
import { audioDataDir, audioPublicDir } from "./media";

/**
 * Giọng AI phía server: tạo file cho câu mới khi lưu nội dung ở trang quản lý.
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

type Job = { c: CharacterId; text: string; key: string };

/** Câu còn thiếu giọng AI */
export function missingAudio(lines: Tri[]): Job[] {
  const have = availableAudio();
  const sets = Object.fromEntries(CHARACTER_IDS.map((c) => [c, new Set(have[c])])) as Record<CharacterId, Set<string>>;
  const out: Job[] = [];
  for (const c of CHARACTER_IDS) {
    for (const tri of lines) {
      const text = tri[VOICES[c].lang].trim();
      if (!text) continue;
      const key = audioKey(c, text);
      if (sets[c].has(key)) continue;
      sets[c].add(key);
      out.push({ c, text, key });
    }
  }
  return out;
}

async function synthesize(c: CharacterId, text: string): Promise<Buffer> {
  const v = VOICES[c];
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
    throw new Error(`Google trả lỗi ${res.status}: ${json.error?.message ?? res.statusText}`);
  }
}

export type AudioResult = { created: number; missing: number; error?: string };

/** Tạo giọng AI cho các câu còn thiếu (tối đa limit câu mỗi lần) */
export async function ensureAudio(lines: Tri[], limit = 60): Promise<AudioResult> {
  const jobs = missingAudio(lines);
  if (!jobs.length) return { created: 0, missing: 0 };
  if (!ttsConfigured()) return { created: 0, missing: jobs.length, error: "Chưa có GOOGLE_TTS_KEY trên server: câu mới dùng giọng của máy." };
  let created = 0;
  let error: string | undefined;
  const queue = jobs.slice(0, limit);
  async function worker() {
    for (let j; (j = queue.shift()) && !error; ) {
      try {
        const audio = await synthesize(j.c, j.text);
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
