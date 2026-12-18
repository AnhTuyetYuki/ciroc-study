"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Variety } from "@/content/accent";
import type { IpaExample, IpaKind } from "@/content/vocab";
import { requireUser } from "@/lib/auth";
import { ensureWordAudio, getAdultVoice, saveAdultVoice, synthesize, ttsConfigured } from "@/lib/tts-server";
import {
  createIpa,
  createLevel,
  createTopic,
  createWord,
  deleteItem,
  getIpa,
  getLevel,
  getTopic,
  getWordEntry,
  moveItem,
  replacePairs,
  updateIpa,
  updateLevel,
  updateTopic,
  updateWord,
  type PairInput,
  type VocabKind,
  type WordInput,
} from "@/lib/vocab";

export type VocabFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const values = (f: FormData) => Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, String(v)]));

function refresh() {
  revalidatePath("/", "layout");
}

function audioNote(r: { created: number; missing: number; error?: string }) {
  if (r.error) return ` ${r.error}`;
  if (r.created) return ` Đã tạo ${r.created} câu giọng AI.` + (r.missing ? ` Còn ${r.missing} câu, bấm “Tạo giọng AI còn thiếu”.` : "");
  return "";
}

// ── Cấp độ ──────────────────────────────────────────────────────────────────

export async function saveLevel(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const id = str(f, "id");
  const input = { code: str(f, "code", 20), name: { vi: str(f, "name_vi"), ja: str(f, "name_ja") }, hidden: f.get("hidden") === "on" };
  if (!input.code) return { error: "Hãy nhập tên cấp độ (ví dụ A1, B2).", values: values(f) };
  if (!id) {
    if (input.code.toLowerCase() === "ipa") return { error: "Tên này đã dùng cho trang IPA, hãy chọn tên khác.", values: values(f) };
    const newId = createLevel(input);
    refresh();
    redirect(`/admin/vocab/${newId}`);
  }
  if (!getLevel(id, { includeHidden: true })) return { error: "Không tìm thấy cấp độ." };
  updateLevel(id, input);
  refresh();
  return { ok: "Đã lưu." };
}

// ── Chủ đề ──────────────────────────────────────────────────────────────────

export async function saveTopic(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const id = str(f, "id");
  const levelId = str(f, "levelId");
  const input = { title: { en: str(f, "title_en"), vi: str(f, "title_vi"), ja: str(f, "title_ja") }, emoji: str(f, "emoji", 16), hidden: f.get("hidden") === "on" };
  if (!input.title.en || !input.title.vi) return { error: "Hãy nhập tên chủ đề tiếng Anh và tiếng Việt.", values: values(f) };
  if (!getLevel(levelId, { includeHidden: true })) return { error: "Không tìm thấy cấp độ.", values: values(f) };
  if (!id) {
    const newId = createTopic(levelId, input);
    refresh();
    redirect(`/admin/vocab/${levelId}/${newId}`);
  }
  const found = getTopic(id, { includeHidden: true });
  if (!found) return { error: "Không tìm thấy chủ đề." };
  updateTopic(id, { ...input, levelId });
  refresh();
  if (found.level.id !== levelId) redirect(`/admin/vocab/${levelId}/${id}`);
  return { ok: "Đã lưu." };
}

// ── Từ ──────────────────────────────────────────────────────────────────────

function readWord(f: FormData): WordInput {
  return {
    en: str(f, "en", 100),
    ipa: str(f, "ipa", 100).replace(/^\/|\/$/g, ""),
    enUk: str(f, "enUk", 100),
    ipaUk: str(f, "ipaUk", 100).replace(/^\/|\/$/g, ""),
    pos: str(f, "pos", 30),
    vi: str(f, "vi"),
    ja: str(f, "ja"),
    emoji: str(f, "emoji", 16),
    example: str(f, "example"),
    exampleVi: str(f, "exampleVi"),
    exampleJa: str(f, "exampleJa"),
    hidden: f.get("hidden") === "on",
  };
}

export async function saveWord(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const id = str(f, "id");
  const topicId = str(f, "topicId");
  const w = readWord(f);
  if (!w.en) return { error: "Hãy nhập từ tiếng Anh.", values: values(f) };
  if (!w.vi && !w.ja) return { error: "Hãy nhập nghĩa (tiếng Việt hoặc tiếng Nhật).", values: values(f) };
  const t = getTopic(topicId, { includeHidden: true });
  if (!t) return { error: "Không tìm thấy chủ đề.", values: values(f) };
  if (!id) {
    createWord(topicId, w);
    refresh();
    const r = await ensureWordAudio(10);
    return { ok: `Đã thêm “${w.en}”.` + audioNote(r) };
  }
  if (!getWordEntry(id, { includeHidden: true })) return { error: "Không tìm thấy từ." };
  updateWord(id, w);
  refresh();
  const r = await ensureWordAudio(10);
  return { ok: "Đã lưu." + audioNote(r) };
}

// ── IPA ─────────────────────────────────────────────────────────────────────

/** Mỗi dòng: từ /phiên âm Anh-Mỹ/ /phiên âm Anh-Anh/ (phần Anh-Anh không bắt buộc) */
function parseExamples(text: string): IpaExample[] | string {
  const out: IpaExample[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const two = /^(.+?)\s+\/([^/]+)\/\s*\/([^/]+)\/$/.exec(line);
    if (two) {
      out.push({ en: two[1].trim(), ipa: two[2].trim(), ipaUk: two[3].trim() });
      continue;
    }
    const m = /^(.+?)\s+\/?([^/]+?)\/?$/.exec(line);
    if (!m) return `Dòng “${line}”: viết theo dạng  từ /phiên âm Mỹ/ /phiên âm Anh/`;
    out.push({ en: m[1].trim(), ipa: m[2].trim() });
  }
  return out;
}

export async function saveIpa(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const id = str(f, "id");
  const kind = str(f, "kind") as IpaKind;
  const examples = parseExamples(str(f, "examples", 3000));
  if (typeof examples === "string") return { error: examples, values: values(f) };
  const input = {
    symbol: str(f, "symbol", 10).replace(/^\/|\/$/g, ""),
    symbolUk: str(f, "symbolUk", 10).replace(/^\/|\/$/g, ""),
    accent: (["us", "uk"].includes(str(f, "accent")) ? str(f, "accent") : "") as "" | "us" | "uk",
    kind: (["vowel", "diphthong", "consonant"].includes(kind) ? kind : "vowel") as IpaKind,
    howtoVi: str(f, "howtoVi", 3000),
    howtoJa: str(f, "howtoJa", 3000),
    noteVi: str(f, "noteVi", 3000),
    noteJa: str(f, "noteJa", 3000),
    examples,
    hidden: f.get("hidden") === "on",
  };
  if (!input.symbol) return { error: "Hãy nhập ký hiệu IPA.", values: values(f) };
  if (!id) {
    const newId = createIpa(input);
    refresh();
    await ensureWordAudio(10);
    redirect(`/admin/vocab/ipa/${newId}`);
  }
  if (!getIpa(id, { includeHidden: true })) return { error: "Không tìm thấy âm." };
  updateIpa(id, input);
  refresh();
  const r = await ensureWordAudio(10);
  return { ok: "Đã lưu." + audioNote(r) };
}

/** Mỗi dòng một cặp:  ship /ʃɪp/ | sheep /ʃip/ | ɪ / i   (thêm # ở đầu dòng để ẩn) */
export async function savePairs(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const text = str(f, "pairs", 30000);
  const pairs: PairInput[] = [];
  for (const raw of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const hidden = raw.startsWith("#");
    const parts = raw.replace(/^#\s*/, "").split("|").map((x) => x.trim());
    const side = (s: string | undefined) => /^(.+?)(?:\s+\/([^/]*)\/)?$/.exec(s ?? "");
    const a = side(parts[0]);
    const b = side(parts[1]);
    if (parts.length < 2 || !a || !b) return { error: `Dòng “${raw}”: viết theo dạng  ship /ʃɪp/ | sheep /ʃip/ | ɪ / i`, values: { pairs: text } };
    pairs.push({ a: a[1].trim(), aIpa: a[2]?.trim() ?? "", b: b[1].trim(), bIpa: b[2]?.trim() ?? "", sounds: parts[2] ?? "", hidden });
  }
  replacePairs(pairs);
  refresh();
  const r = await ensureWordAudio(20);
  return { ok: `Đã lưu ${pairs.length} cặp.` + audioNote(r) };
}

// ── Chung ───────────────────────────────────────────────────────────────────

const KINDS: VocabKind[] = ["level", "topic", "word", "ipa"];

export async function moveVocab(f: FormData) {
  await requireAdmin();
  const kind = str(f, "kind") as VocabKind;
  if (!KINDS.includes(kind)) return;
  moveItem(kind, str(f, "id"), str(f, "dir") === "up" ? -1 : 1);
  refresh();
}

export async function removeVocab(f: FormData) {
  await requireAdmin();
  const kind = str(f, "kind") as VocabKind;
  if (!KINDS.includes(kind)) return;
  deleteItem(kind, str(f, "id"));
  refresh();
  redirect(str(f, "back") || "/admin/vocab");
}

// ── Giọng đọc ───────────────────────────────────────────────────────────────

const VOICE_PREFIX: Record<Variety, string> = { us: "en-US", uk: "en-GB" };

function readVoice(f: FormData, variety: Variety) {
  const voice = str(f, "voice");
  const pitch = Number(str(f, "pitch"));
  const speakingRate = Number(str(f, "speakingRate"));
  const playbackRate = Number(str(f, "playbackRate"));
  if (!new RegExp(`^${VOICE_PREFIX[variety]}-[\\w-]+$`).test(voice)) return `Hãy chọn một giọng ${VOICE_PREFIX[variety]}.`;
  if (!Number.isFinite(pitch) || pitch < -20 || pitch > 20) return "Cao độ phải từ -20 đến 20.";
  if (!Number.isFinite(speakingRate) || speakingRate < 0.5 || speakingRate > 1.5) return "Tốc độ đọc phải từ 0.5 đến 1.5.";
  if (!Number.isFinite(playbackRate) || playbackRate < 0.8 || playbackRate > 1.5) return "Tốc độ phát phải từ 0.8 đến 1.5.";
  return { voice, pitch, speakingRate, playbackRate };
}

async function saveVoiceFor(variety: Variety, f: FormData): Promise<VocabFormState> {
  await requireAdmin();
  const v = readVoice(f, variety);
  if (typeof v === "string") return { error: v, values: values(f) };
  saveAdultVoice(v, variety);
  refresh();
  return { ok: "Đã lưu giọng. Bấm “Tạo giọng AI còn thiếu” để tạo lại file cho giọng mới." };
}

async function previewVoiceFor(variety: Variety, f: FormData): Promise<{ audio?: string; error?: string }> {
  await requireAdmin();
  const v = readVoice(f, variety);
  if (typeof v === "string") return { error: v };
  if (!ttsConfigured()) return { error: "Chưa có GOOGLE_TTS_KEY trên server nên không nghe thử được." };
  try {
    const buf = await synthesize({ ...v, languageCode: getAdultVoice(variety).languageCode }, str(f, "sample", 200) || "Hello! Nice to meet you.");
    return { audio: buf.toString("base64") };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

export async function saveVocabVoice(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  return saveVoiceFor("us", f);
}

export async function saveVocabVoiceUk(_p: VocabFormState, f: FormData): Promise<VocabFormState> {
  return saveVoiceFor("uk", f);
}

export async function previewVocabVoice(f: FormData): Promise<{ audio?: string; error?: string }> {
  return previewVoiceFor("us", f);
}

export async function previewVocabVoiceUk(f: FormData): Promise<{ audio?: string; error?: string }> {
  return previewVoiceFor("uk", f);
}

export async function resetVocabVoice(f: FormData) {
  await requireAdmin();
  saveAdultVoice(null, str(f, "variety") === "uk" ? "uk" : "us");
  refresh();
}

/** Tạo một đợt (tối đa 60 câu); trình duyệt gọi lặp lại đến khi đủ */
export async function generateWordAudio(): Promise<{ created: number; missing: number; error?: string }> {
  await requireAdmin();
  const r = await ensureWordAudio(60);
  if (r.created) refresh();
  return r;
}
