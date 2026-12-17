"use server";

import { revalidatePath } from "next/cache";
import { PHRASE_KEYS, type CharacterPhrases } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getCharacters, resetCharacter, saveCharacterPhrases, saveCharacterVoice } from "@/lib/kid-characters";
import { CHARACTER_IDS, type CharacterId } from "@/lib/kid-settings";
import { ensureAudio, synthesize, ttsConfigured } from "@/lib/tts-server";

export type CharFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function charId(v: unknown): CharacterId {
  if (!CHARACTER_IDS.includes(v as CharacterId)) throw new Error("Nhân vật không hợp lệ");
  return v as CharacterId;
}

function refresh() {
  revalidatePath("/", "layout");
}

function audioNote(r: { created: number; missing: number; error?: string }) {
  if (r.error) return ` ${r.error}`;
  if (r.created) return ` Đã tạo ${r.created} câu giọng AI.` + (r.missing ? ` Còn ${r.missing} câu, bấm “Tạo giọng AI còn thiếu”.` : "");
  return "";
}

type VoiceInput = { voice: string; pitch: number; speakingRate: number; playbackRate: number };

function readVoice(f: FormData): VoiceInput | string {
  const voice = str(f, "voice");
  const pitch = Number(str(f, "pitch"));
  const speakingRate = Number(str(f, "speakingRate"));
  const playbackRate = Number(str(f, "playbackRate"));
  if (!/^[a-z]{2,3}-[A-Z]{2}-[\w-]+$/.test(voice)) return "Hãy chọn một giọng Google.";
  if (!Number.isFinite(pitch) || pitch < -20 || pitch > 20) return "Cao độ phải từ -20 đến 20.";
  if (!Number.isFinite(speakingRate) || speakingRate < 0.5 || speakingRate > 1.5) return "Tốc độ đọc phải từ 0.5 đến 1.5.";
  if (!Number.isFinite(playbackRate) || playbackRate < 0.8 || playbackRate > 1.5) return "Độ trẻ phải từ 0.8 đến 1.5.";
  return { voice, pitch, speakingRate, playbackRate };
}

export async function saveVoice(_p: CharFormState, f: FormData): Promise<CharFormState> {
  await requireAdmin();
  const c = charId(f.get("id"));
  const v = readVoice(f);
  const values = Object.fromEntries(["voice", "pitch", "speakingRate", "playbackRate"].map((k) => [k, str(f, k)]));
  if (typeof v === "string") return { error: v, values };
  const cur = getCharacters()[c].voice;
  if (!v.voice.startsWith(cur.languageCode)) return { error: `Giọng phải là giọng ${cur.languageCode}.`, values };
  saveCharacterVoice(c, v);
  const r = await ensureAudio(400, c);
  refresh();
  return { ok: "Đã lưu giọng." + audioNote(r) };
}

/** Nghe thử một câu với giọng đang chọn trên form (chưa lưu). Trả về mp3 dạng base64. */
export async function previewVoice(f: FormData): Promise<{ audio?: string; error?: string }> {
  await requireAdmin();
  const c = charId(f.get("id"));
  const v = readVoice(f);
  if (typeof v === "string") return { error: v };
  if (!ttsConfigured()) return { error: "Chưa có GOOGLE_TTS_KEY trên server nên không nghe thử được." };
  const text = str(f, "sample").slice(0, 200) || getCharacters()[c].phrases.hello || "Hello!";
  try {
    const buf = await synthesize({ ...v, languageCode: getCharacters()[c].voice.languageCode }, text);
    return { audio: buf.toString("base64") };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

export async function savePhrases(_p: CharFormState, f: FormData): Promise<CharFormState> {
  await requireAdmin();
  const c = charId(f.get("id"));
  const p = Object.fromEntries(PHRASE_KEYS.map((k) => [k, str(f, k).slice(0, 200)])) as CharacterPhrases;
  if (p.great && !/\{name\}/i.test(p.great)) {
    return { error: "Câu “Bé chọn đúng” cần có {name} (chỗ điền tên đồ vật), hoặc để trống.", values: p };
  }
  saveCharacterPhrases(c, p);
  const r = await ensureAudio(400, c);
  refresh();
  return { ok: "Đã lưu câu thoại." + audioNote(r) };
}

export async function resetPart(f: FormData): Promise<void> {
  await requireAdmin();
  const c = charId(f.get("id"));
  const part = f.get("part") === "voice" ? "voice" : "phrases";
  resetCharacter(c, part);
  await ensureAudio(60, c);
  refresh();
}

export async function generateCharacterAudio(id: string): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const c = charId(id);
  const r = await ensureAudio(300, c);
  refresh();
  if (r.error) return { error: (r.created ? `Đã tạo ${r.created} câu. ` : "") + r.error };
  if (!r.created) return { ok: "Mọi câu đã có giọng AI." };
  return { ok: `Đã tạo ${r.created} câu giọng AI.` + (r.missing ? ` Còn ${r.missing} câu, bấm lại để tạo tiếp.` : "") };
}
