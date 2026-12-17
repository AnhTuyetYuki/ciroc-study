"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseExercises, type Title3 } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import {
  createGrammar,
  createReading,
  deleteLesson,
  getGrammar,
  getReading,
  moveLesson,
  updateGrammar,
  updateReading,
  type LessonKind,
} from "@/lib/lessons";
import { ensureWordAudio } from "@/lib/tts-server";
import { getLevel } from "@/lib/vocab";

export type LessonFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
/** Ô nhiều dòng: giữ xuống dòng, bỏ \r */
const text = (f: FormData, k: string, max = 20000) => String(f.get(k) ?? "").replace(/\r/g, "").trim().slice(0, max);
const values = (f: FormData) => Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, String(v)]));

function refresh() {
  revalidatePath("/", "layout");
}

function readTitle(f: FormData): Title3 {
  return { en: str(f, "title_en", 120), vi: str(f, "title_vi", 160), ja: str(f, "title_ja", 160) };
}

function audioNote(r: { created: number; missing: number; error?: string }) {
  if (r.error) return ` ${r.error}`;
  if (r.created) return ` Đã tạo ${r.created} câu giọng AI.` + (r.missing ? ` Còn ${r.missing} câu: bấm “Tạo giọng AI còn thiếu”.` : "");
  return "";
}

/** Thêm bài mới (chỉ cấp độ + tên), rồi mở trang sửa */
export async function addLesson(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  await requireAdmin();
  const kind = str(f, "kind") as LessonKind;
  const levelId = str(f, "levelId");
  const title = readTitle(f);
  if (!title.en || !title.vi) return { error: "Hãy nhập tên bài tiếng Anh và tiếng Việt.", values: values(f) };
  if (!getLevel(levelId, { includeHidden: true })) return { error: "Hãy chọn cấp độ.", values: values(f) };
  if (kind === "grammar") {
    const id = createGrammar(levelId, title);
    refresh();
    redirect(`/admin/grammar/${id}`);
  }
  const id = createReading(levelId, title);
  refresh();
  redirect(`/admin/reading/${id}`);
}

export async function saveGrammar(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  await requireAdmin();
  const id = str(f, "id");
  if (!getGrammar(id, { includeHidden: true })) return { error: "Không tìm thấy bài." };
  const input = {
    levelId: str(f, "levelId"),
    title: readTitle(f),
    structure: text(f, "structure", 3000),
    explainVi: text(f, "explainVi", 8000),
    explainJa: text(f, "explainJa", 8000),
    examples: text(f, "examples"),
    mistakesVi: text(f, "mistakesVi", 8000),
    mistakesJa: text(f, "mistakesJa", 8000),
    exercises: text(f, "exercises"),
    hidden: f.get("hidden") === "on",
  };
  if (!input.title.en || !input.title.vi) return { error: "Hãy nhập tên bài tiếng Anh và tiếng Việt.", values: values(f) };
  if (!getLevel(input.levelId, { includeHidden: true })) return { error: "Hãy chọn cấp độ.", values: values(f) };
  const ex = parseExercises(input.exercises);
  if (typeof ex === "string") return { error: `Bài tập: ${ex}`, values: values(f) };
  updateGrammar(id, input);
  refresh();
  const r = await ensureWordAudio(20);
  return { ok: `Đã lưu (${ex.length} câu bài tập).` + audioNote(r) };
}

export async function saveReading(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  await requireAdmin();
  const id = str(f, "id");
  if (!getReading(id, { includeHidden: true })) return { error: "Không tìm thấy bài." };
  const input = {
    levelId: str(f, "levelId"),
    title: readTitle(f),
    emoji: str(f, "emoji", 16),
    body: text(f, "body"),
    translationVi: text(f, "translationVi"),
    translationJa: text(f, "translationJa"),
    glossary: text(f, "glossary"),
    noteVi: text(f, "noteVi", 5000),
    noteJa: text(f, "noteJa", 5000),
    grammarIds: str(f, "grammarIds", 500)
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .join(","),
    questions: text(f, "questions"),
    hidden: f.get("hidden") === "on",
  };
  if (!input.title.en || !input.title.vi) return { error: "Hãy nhập tên bài tiếng Anh và tiếng Việt.", values: values(f) };
  if (!getLevel(input.levelId, { includeHidden: true })) return { error: "Hãy chọn cấp độ.", values: values(f) };
  const bad = input.grammarIds.split(",").filter((g) => g && !getGrammar(g, { includeHidden: true }));
  if (bad.length) return { error: `Không có bài ngữ pháp: ${bad.join(", ")}`, values: values(f) };
  const q = parseExercises(input.questions);
  if (typeof q === "string") return { error: `Câu hỏi: ${q}`, values: values(f) };
  updateReading(id, input);
  refresh();
  const r = await ensureWordAudio(30);
  return { ok: `Đã lưu (${q.length} câu hỏi).` + audioNote(r) };
}

const KINDS: LessonKind[] = ["grammar", "reading"];

export async function moveLessonAction(f: FormData) {
  await requireAdmin();
  const kind = str(f, "kind") as LessonKind;
  if (!KINDS.includes(kind)) return;
  moveLesson(kind, str(f, "id"), str(f, "dir") === "up" ? -1 : 1);
  refresh();
}

export async function removeLesson(f: FormData) {
  await requireAdmin();
  const kind = str(f, "kind") as LessonKind;
  if (!KINDS.includes(kind)) return;
  deleteLesson(kind, str(f, "id"));
  refresh();
  redirect(kind === "grammar" ? "/admin/grammar" : "/admin/reading");
}
