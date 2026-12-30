"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseDialogue, parseExercises, type Title3 } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import {
  createDialogue,
  createGrammar,
  createReading,
  deleteLesson,
  getDialogue,
  getGrammar,
  getReading,
  moveLesson,
  updateDialogue,
  updateGrammar,
  updateReading,
  type LessonKind,
} from "@/lib/lessons";
import { ensureWordAudio } from "@/lib/tts-server";
import { getLevel } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";
import type { T } from "@/lib/i18n";

export type LessonFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function adminT() {
  await requireAdmin();
  return getT();
}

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

function audioNote(t: T, r: { created: number; missing: number; error?: string }) {
  if (r.error) return ` ${r.error}`;
  if (r.created)
    return (
      " " +
      t(`Đã tạo ${r.created} câu giọng AI.`, `AI 音声を ${r.created} 文作成しました。`, `Made ${r.created} AI voice lines.`) +
      (r.missing ? " " + t(`Còn ${r.missing} câu: bấm “Tạo giọng AI còn thiếu”.`, `残り ${r.missing} 文：「足りない AI 音声を作成」を押してください。`, `${r.missing} left: press “Make missing AI voices”.`) : "")
    );
  return "";
}

/** Thêm bài mới (chỉ cấp độ + tên), rồi mở trang sửa */
export async function addLesson(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  const t = await adminT();
  const kind = str(f, "kind") as LessonKind;
  const levelId = str(f, "levelId");
  const title = readTitle(f);
  if (!title.en || !title.vi) return { error: t("Hãy nhập tên bài tiếng Anh và tiếng Việt.", "レッスン名を英語とベトナム語で入力してください。", "Enter the lesson title in English and Vietnamese."), values: values(f) };
  if (!getLevel(levelId, { includeHidden: true })) return { error: t("Hãy chọn cấp độ.", "レベルを選んでください。", "Choose a level."), values: values(f) };
  if (kind === "grammar") {
    const id = createGrammar(levelId, title);
    refresh();
    redirect(`/admin/grammar/${id}`);
  }
  if (kind === "listening") {
    const id = createDialogue(levelId, title);
    refresh();
    redirect(`/admin/listening/${id}`);
  }
  const id = createReading(levelId, title);
  refresh();
  redirect(`/admin/reading/${id}`);
}

export async function saveGrammar(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  const t = await adminT();
  const id = str(f, "id");
  if (!getGrammar(id, { includeHidden: true })) return { error: t("Không tìm thấy bài.", "レッスンが見つかりません。", "Lesson not found.") };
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
  if (!input.title.en || !input.title.vi) return { error: t("Hãy nhập tên bài tiếng Anh và tiếng Việt.", "レッスン名を英語とベトナム語で入力してください。", "Enter the lesson title in English and Vietnamese."), values: values(f) };
  if (!getLevel(input.levelId, { includeHidden: true })) return { error: t("Hãy chọn cấp độ.", "レベルを選んでください。", "Choose a level."), values: values(f) };
  const ex = parseExercises(input.exercises);
  if (typeof ex === "string") return { error: `${t("Bài tập", "練習問題", "Exercises")}: ${ex}`, values: values(f) };
  updateGrammar(id, input);
  refresh();
  const r = await ensureWordAudio(20);
  return { ok: t(`Đã lưu (${ex.length} câu bài tập).`, `保存しました（練習問題 ${ex.length} 問）。`, `Saved (${ex.length} exercises).`) + audioNote(t, r) };
}

export async function saveReading(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  const t = await adminT();
  const id = str(f, "id");
  if (!getReading(id, { includeHidden: true })) return { error: t("Không tìm thấy bài.", "レッスンが見つかりません。", "Lesson not found.") };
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
  if (!input.title.en || !input.title.vi) return { error: t("Hãy nhập tên bài tiếng Anh và tiếng Việt.", "レッスン名を英語とベトナム語で入力してください。", "Enter the lesson title in English and Vietnamese."), values: values(f) };
  if (!getLevel(input.levelId, { includeHidden: true })) return { error: t("Hãy chọn cấp độ.", "レベルを選んでください。", "Choose a level."), values: values(f) };
  const bad = input.grammarIds.split(",").filter((g) => g && !getGrammar(g, { includeHidden: true }));
  if (bad.length) return { error: `${t("Không có bài ngữ pháp", "文法レッスンがありません", "No such grammar lesson")}: ${bad.join(", ")}`, values: values(f) };
  const q = parseExercises(input.questions);
  if (typeof q === "string") return { error: `${t("Câu hỏi", "問題", "Questions")}: ${q}`, values: values(f) };
  updateReading(id, input);
  refresh();
  const r = await ensureWordAudio(30);
  return { ok: t(`Đã lưu (${q.length} câu hỏi).`, `保存しました（問題 ${q.length} 問）。`, `Saved (${q.length} questions).`) + audioNote(t, r) };
}

export async function saveDialogue(_p: LessonFormState, f: FormData): Promise<LessonFormState> {
  const t = await adminT();
  const id = str(f, "id");
  if (!getDialogue(id, { includeHidden: true })) return { error: t("Không tìm thấy bài.", "レッスンが見つかりません。", "Lesson not found.") };
  const input = {
    levelId: str(f, "levelId"),
    title: readTitle(f),
    emoji: str(f, "emoji", 16),
    voices: str(f, "voices", 300),
    lines: text(f, "lines"),
    questions: text(f, "questions"),
    hidden: f.get("hidden") === "on",
  };
  if (!input.title.en || !input.title.vi) return { error: t("Hãy nhập tên bài tiếng Anh và tiếng Việt.", "レッスン名を英語とベトナム語で入力してください。", "Enter the lesson title in English and Vietnamese."), values: values(f) };
  if (!getLevel(input.levelId, { includeHidden: true })) return { error: t("Hãy chọn cấp độ.", "レベルを選んでください。", "Choose a level."), values: values(f) };
  const d = parseDialogue(input.lines, input.voices);
  if (typeof d === "string") return { error: `${t("Lời thoại", "セリフ", "Lines")}: ${d}`, values: values(f) };
  const unknown = input.voices
    .split(/[,\n]/)
    .map((x) => x.split("=")[0].trim())
    .filter((n) => n && !d.speakers.some((s) => s.name === n));
  if (unknown.length) return { error: `${t("Giọng: không có người nói", "声：この話し手はいません", "Voices: no such speaker")} “${unknown.join(", ")}”`, values: values(f) };
  const q = parseExercises(input.questions);
  if (typeof q === "string") return { error: `${t("Câu hỏi", "問題", "Questions")}: ${q}`, values: values(f) };
  updateDialogue(id, input);
  refresh();
  const r = await ensureWordAudio(30);
  return { ok: t(`Đã lưu (${d.lines.length} câu thoại, ${q.length} câu hỏi).`, `保存しました（セリフ ${d.lines.length} 文、問題 ${q.length} 問）。`, `Saved (${d.lines.length} lines, ${q.length} questions).`) + audioNote(t, r) };
}

const KINDS: LessonKind[] = ["grammar", "reading", "listening"];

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
  redirect({ grammar: "/admin/grammar", reading: "/admin/reading", listening: "/admin/listening" }[kind]);
}
