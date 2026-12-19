"use server";

import { revalidatePath } from "next/cache";
import { PHRASE_KEYS, type CharacterPhrases } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getCharacters, resetCharacter, saveCharacterPhrases, saveCharacterVoice } from "@/lib/kid-characters";
import { CHARACTER_IDS, type CharacterId } from "@/lib/kid-settings";
import { ensureAudio, synthesize, ttsConfigured } from "@/lib/tts-server";
import { getT } from "@/lib/i18n-server";
import type { T } from "@/lib/i18n";

export type CharFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function adminT() {
  await requireAdmin();
  return getT();
}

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

function audioNote(t: T, r: { created: number; missing: number; error?: string }) {
  if (r.error) return ` ${r.error}`;
  if (r.created)
    return (
      " " +
      t(`Đã tạo ${r.created} câu giọng AI.`, `AI 音声を ${r.created} 文作成しました。`, `Made ${r.created} AI voice lines.`) +
      (r.missing ? " " + t(`Còn ${r.missing} câu, bấm “Tạo giọng AI còn thiếu”.`, `残り ${r.missing} 文。「足りない AI 音声を作成」を押してください。`, `${r.missing} left, press “Make missing AI voices”.`) : "")
    );
  return "";
}

type VoiceInput = { voice: string; pitch: number; speakingRate: number; playbackRate: number };

function readVoice(t: T, f: FormData): VoiceInput | string {
  const voice = str(f, "voice");
  const pitch = Number(str(f, "pitch"));
  const speakingRate = Number(str(f, "speakingRate"));
  const playbackRate = Number(str(f, "playbackRate"));
  if (!/^[a-z]{2,3}-[A-Z]{2}-[\w-]+$/.test(voice)) return t("Hãy chọn một giọng Google.", "Google の声を選んでください。", "Choose a Google voice.");
  if (!Number.isFinite(pitch) || pitch < -20 || pitch > 20) return t("Cao độ phải từ -20 đến 20.", "ピッチは -20〜20 にしてください。", "Pitch must be between -20 and 20.");
  if (!Number.isFinite(speakingRate) || speakingRate < 0.5 || speakingRate > 1.5) return t("Tốc độ đọc phải từ 0.5 đến 1.5.", "読む速さは 0.5〜1.5 にしてください。", "Speaking rate must be between 0.5 and 1.5.");
  if (!Number.isFinite(playbackRate) || playbackRate < 0.8 || playbackRate > 1.5) return t("Độ trẻ phải từ 0.8 đến 1.5.", "若さは 0.8〜1.5 にしてください。", "Youthfulness must be between 0.8 and 1.5.");
  return { voice, pitch, speakingRate, playbackRate };
}

export async function saveVoice(_p: CharFormState, f: FormData): Promise<CharFormState> {
  const t = await adminT();
  const c = charId(f.get("id"));
  const v = readVoice(t, f);
  const values = Object.fromEntries(["voice", "pitch", "speakingRate", "playbackRate"].map((k) => [k, str(f, k)]));
  if (typeof v === "string") return { error: v, values };
  const cur = getCharacters()[c].voice;
  if (!v.voice.startsWith(cur.languageCode)) return { error: t(`Giọng phải là giọng ${cur.languageCode}.`, `${cur.languageCode} の声を選んでください。`, `The voice must be a ${cur.languageCode} voice.`), values };
  saveCharacterVoice(c, v);
  const r = await ensureAudio(400, c);
  refresh();
  return { ok: t("Đã lưu giọng.", "声を保存しました。", "Voice saved.") + audioNote(t, r) };
}

/** Nghe thử một câu với giọng đang chọn trên form (chưa lưu). Trả về mp3 dạng base64. */
export async function previewVoice(f: FormData): Promise<{ audio?: string; error?: string }> {
  const t = await adminT();
  const c = charId(f.get("id"));
  const v = readVoice(t, f);
  if (typeof v === "string") return { error: v };
  if (!ttsConfigured()) return { error: t("Chưa có GOOGLE_TTS_KEY trên server nên không nghe thử được.", "サーバーに GOOGLE_TTS_KEY がないため試聴できません。", "GOOGLE_TTS_KEY is not set on the server, so preview is unavailable.") };
  const text = str(f, "sample").slice(0, 200) || getCharacters()[c].phrases.hello || "Hello!";
  try {
    const buf = await synthesize({ ...v, languageCode: getCharacters()[c].voice.languageCode }, text);
    return { audio: buf.toString("base64") };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

export async function savePhrases(_p: CharFormState, f: FormData): Promise<CharFormState> {
  const t = await adminT();
  const c = charId(f.get("id"));
  const p = Object.fromEntries(PHRASE_KEYS.map((k) => [k, str(f, k).slice(0, 200)])) as CharacterPhrases;
  if (p.great && !/\{name\}/i.test(p.great)) {
    return { error: t("Câu “Bé chọn đúng” cần có {name} (chỗ điền tên đồ vật), hoặc để trống.", "「正解したとき」のセリフには {name}（ものの名前が入る場所）が必要です。または空欄にしてください。", "The “Child picks right” line needs {name} (where the object’s name goes), or leave it blank."), values: p };
  }
  saveCharacterPhrases(c, p);
  const r = await ensureAudio(400, c);
  refresh();
  return { ok: t("Đã lưu câu thoại.", "セリフを保存しました。", "Lines saved.") + audioNote(t, r) };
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
  const t = await adminT();
  const c = charId(id);
  const r = await ensureAudio(300, c);
  refresh();
  if (r.error) return { error: (r.created ? t(`Đã tạo ${r.created} câu. `, `${r.created} 文作成しました。`, `Made ${r.created} lines. `) : "") + r.error };
  if (!r.created) return { ok: t("Mọi câu đã có giọng AI.", "すべての文に AI 音声があります。", "Every line already has an AI voice.") };
  return { ok: t(`Đã tạo ${r.created} câu giọng AI.`, `AI 音声を ${r.created} 文作成しました。`, `Made ${r.created} AI voice lines.`) + (r.missing ? " " + t(`Còn ${r.missing} câu, bấm lại để tạo tiếp.`, `残り ${r.missing} 文。もう一度押すと続きを作成します。`, `${r.missing} left, press again to continue.`) : "") };
}
