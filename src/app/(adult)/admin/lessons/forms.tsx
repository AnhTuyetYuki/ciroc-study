"use client";

import { useActionState } from "react";
import { EXERCISE_HELP, type GrammarLesson, type Reading } from "@/content/lesson-parse";
import type { LessonKind } from "@/lib/lessons";
import { addLesson, moveLessonAction, saveGrammar, saveReading, type LessonFormState } from "./actions";

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";
type Lv = { id: string; code: string };

function Status({ state }: { state: LessonFormState }) {
  if (state?.error) return <p className="text-rose-600" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-emerald-600" role="status">{state.ok}</p>;
  return null;
}

function Field({ name, label, v, lang, hint, area, mono, required }: { name: string; label: string; v: Record<string, string>; lang?: string; hint?: string; area?: number; mono?: boolean; required?: boolean }) {
  const cls = `${input} font-normal ${mono ? "font-mono text-sm" : ""}`;
  return (
    <label className="block text-sm font-bold">
      {label}
      {area ? (
        <textarea name={name} lang={lang} rows={area} required={required} defaultValue={v[name] ?? ""} className={cls} />
      ) : (
        <input name={name} lang={lang} required={required} defaultValue={v[name] ?? ""} className={cls} />
      )}
      {hint && <span className="block text-xs font-normal whitespace-pre-line text-slate-500">{hint}</span>}
    </label>
  );
}

function TitleFields({ v }: { v: Record<string, string> }) {
  return (
    <>
      <Field name="title_en" label="Tên tiếng Anh" v={v} lang="en" required />
      <Field name="title_vi" label="Tên tiếng Việt" v={v} lang="vi" required />
      <Field name="title_ja" label="Tên tiếng Nhật" v={v} lang="ja" />
    </>
  );
}

function LevelSelect({ levels, value }: { levels: Lv[]; value: string }) {
  return (
    <label className="block text-sm font-bold">
      Cấp độ
      <select name="levelId" defaultValue={value} className={input}>
        {levels.map((l) => (
          <option key={l.id} value={l.id}>
            {l.code}
          </option>
        ))}
      </select>
    </label>
  );
}

function HiddenBox({ checked }: { checked: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="hidden" defaultChecked={checked} className="h-5 w-5 accent-amber-500" />
      Ẩn bài này khỏi trang học
    </label>
  );
}

function SaveButton({ pending }: { pending: boolean }) {
  return (
    <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
      {pending ? "Đang lưu…" : "Lưu"}
    </button>
  );
}

export function AddLessonForm({ kind, levels }: { kind: LessonKind; levels: Lv[] }) {
  const [state, action, pending] = useActionState(addLesson, null);
  const v = state?.values ?? {};
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} className="space-y-3">
      <input type="hidden" name="kind" value={kind} />
      <div className="grid gap-3 sm:grid-cols-[7rem_1fr_1fr_1fr]">
        <LevelSelect levels={levels} value={v.levelId ?? levels[0]?.id ?? ""} />
        <TitleFields v={v} />
      </div>
      <Status state={state} />
      <button disabled={pending} className="btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
        {pending ? "Đang thêm…" : kind === "grammar" ? "Thêm bài ngữ pháp" : "Thêm bài đọc"}
      </button>
    </form>
  );
}

export function GrammarForm({ lesson, levels }: { lesson: GrammarLesson; levels: Lv[] }) {
  const [state, action, pending] = useActionState(saveGrammar, null);
  const v: Record<string, string> = {
    title_en: lesson.title.en,
    title_vi: lesson.title.vi,
    title_ja: lesson.title.ja,
    structure: lesson.structure,
    explainVi: lesson.explainVi,
    explainJa: lesson.explainJa,
    examples: lesson.examples,
    mistakesVi: lesson.mistakesVi,
    mistakesJa: lesson.mistakesJa,
    exercises: lesson.exercises,
    ...(lesson.hidden ? { hidden: "on" } : {}),
    levelId: lesson.levelId,
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-4">
      <input type="hidden" name="id" value={lesson.id} />
      <div className="grid gap-3 sm:grid-cols-[7rem_1fr_1fr_1fr]">
        <LevelSelect levels={levels} value={v.levelId} />
        <TitleFields v={v} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Field name="structure" label="🧩 Cấu trúc (mỗi dòng một công thức)" v={v} area={5} mono />
          <Field name="explainVi" label="💡 Giải thích tiếng Việt" v={v} lang="vi" area={6} />
          <Field name="explainJa" label="💡 Giải thích tiếng Nhật" v={v} lang="ja" area={5} />
          <Field name="mistakesVi" label="⚠️ Lỗi hay gặp của người Việt" v={v} lang="vi" area={4} />
          <Field name="mistakesJa" label="⚠️ 日本人によくある間違い" v={v} lang="ja" area={4} />
        </div>
        <div className="space-y-3">
          <Field name="examples" label="🔊 Câu ví dụ" hint="Mỗi dòng: câu tiếng Anh | dịch Việt | dịch Nhật" v={v} area={8} />
          <Field name="exercises" label="✏️ Bài tập" hint={EXERCISE_HELP} v={v} area={14} mono />
        </div>
      </div>
      <HiddenBox checked={v.hidden === "on"} />
      <Status state={state} />
      <SaveButton pending={pending} />
    </form>
  );
}

export function ReadingForm({ reading, levels }: { reading: Reading; levels: Lv[] }) {
  const [state, action, pending] = useActionState(saveReading, null);
  const v: Record<string, string> = {
    title_en: reading.title.en,
    title_vi: reading.title.vi,
    title_ja: reading.title.ja,
    emoji: reading.emoji,
    body: reading.body,
    translationVi: reading.translationVi,
    translationJa: reading.translationJa,
    glossary: reading.glossary,
    noteVi: reading.noteVi,
    noteJa: reading.noteJa,
    grammarIds: reading.grammarIds,
    questions: reading.questions,
    ...(reading.hidden ? { hidden: "on" } : {}),
    levelId: reading.levelId,
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-4">
      <input type="hidden" name="id" value={reading.id} />
      <div className="grid gap-3 sm:grid-cols-[7rem_5rem_1fr_1fr_1fr]">
        <LevelSelect levels={levels} value={v.levelId} />
        <Field name="emoji" label="Emoji" v={v} />
        <TitleFields v={v} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Field name="body" label="📰 Bài đọc tiếng Anh" hint="Dòng trống ngăn cách các đoạn. Mỗi câu có giọng AI riêng." v={v} lang="en" area={16} />
        <Field name="translationVi" label="Bản dịch tiếng Việt" hint="Chia đoạn giống bài đọc." v={v} lang="vi" area={16} />
        <Field name="translationJa" label="Bản dịch tiếng Nhật" hint="Chia đoạn giống bài đọc." v={v} lang="ja" area={16} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Field name="glossary" label="📒 Từ mới" hint="Mỗi dòng: từ hoặc cụm từ | nghĩa Việt | nghĩa Nhật" v={v} area={6} />
          <Field name="noteVi" label="📘 Ghi chú ngữ pháp (Việt)" v={v} lang="vi" area={3} />
          <Field name="noteJa" label="📘 Ghi chú ngữ pháp (Nhật)" v={v} lang="ja" area={3} />
          <Field name="grammarIds" label="Bài ngữ pháp liên quan" hint="Mã bài, cách nhau bằng dấu phẩy (xem ở danh sách ngữ pháp). Ví dụ: a1-be, a1-present-simple" v={v} mono />
        </div>
        <Field name="questions" label="❓ Câu hỏi" hint={EXERCISE_HELP} v={v} area={12} mono />
      </div>
      <HiddenBox checked={v.hidden === "on"} />
      <Status state={state} />
      <SaveButton pending={pending} />
    </form>
  );
}

export function LessonMove({ kind, id, first, last }: { kind: LessonKind; id: string; first: boolean; last: boolean }) {
  return (
    <form action={moveLessonAction} className="flex shrink-0 flex-col">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <button name="dir" value="up" disabled={first} aria-label="Lên trên" className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▲
      </button>
      <button name="dir" value="down" disabled={last} aria-label="Xuống dưới" className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▼
      </button>
    </form>
  );
}
