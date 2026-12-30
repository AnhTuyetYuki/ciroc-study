"use client";

import { useActionState } from "react";
import { EXERCISE_HELP, EXERCISE_HELP_EN, EXERCISE_HELP_JA, type Dialogue, type GrammarLesson, type Reading } from "@/content/lesson-parse";
import type { LessonKind } from "@/lib/lessons";
import { addLesson, moveLessonAction, saveDialogue, saveGrammar, saveReading, type LessonFormState } from "./actions";
import { useT } from "@/components/ui-lang";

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
  const t = useT();
  return (
    <>
      <Field name="title_en" label={t("Tên tiếng Anh", "英語名", "English title")} v={v} lang="en" required />
      <Field name="title_vi" label={t("Tên tiếng Việt", "ベトナム語名", "Vietnamese title")} v={v} lang="vi" required />
      <Field name="title_ja" label={t("Tên tiếng Nhật", "日本語名", "Japanese title")} v={v} lang="ja" />
    </>
  );
}

function LevelSelect({ levels, value }: { levels: Lv[]; value: string }) {
  const t = useT();
  return (
    <label className="block text-sm font-bold">
      {t("Cấp độ", "レベル", "Level")}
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
  const t = useT();
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="hidden" defaultChecked={checked} className="h-5 w-5 accent-amber-500" />
      {t("Ẩn bài này khỏi trang học", "このレッスンを学習ページで非表示にする", "Hide this lesson from the learning pages")}
    </label>
  );
}

function SaveButton({ pending }: { pending: boolean }) {
  const t = useT();
  return (
    <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
      {pending ? t("Đang lưu…", "保存中…", "Saving…") : t("Lưu", "保存", "Save")}
    </button>
  );
}

export function AddLessonForm({ kind, levels }: { kind: LessonKind; levels: Lv[] }) {
  const t = useT();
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
        {pending
          ? t("Đang thêm…", "追加中…", "Adding…")
          : kind === "grammar"
            ? t("Thêm bài ngữ pháp", "文法レッスンを追加", "Add grammar lesson")
            : kind === "listening"
              ? t("Thêm hội thoại", "会話を追加", "Add dialogue")
              : t("Thêm bài đọc", "読み物を追加", "Add reading")}
      </button>
    </form>
  );
}

export function GrammarForm({ lesson, levels }: { lesson: GrammarLesson; levels: Lv[] }) {
  const t = useT();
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
          <Field name="structure" label={t("🧩 Cấu trúc (mỗi dòng một công thức)", "🧩 構文（1行に1つ）", "🧩 Pattern (one per line)")} v={v} area={5} mono />
          <Field name="explainVi" label={t("💡 Giải thích tiếng Việt", "💡 解説（ベトナム語）", "💡 Explanation (Vietnamese)")} v={v} lang="vi" area={6} />
          <Field name="explainJa" label={t("💡 Giải thích tiếng Nhật", "💡 解説（日本語）", "💡 Explanation (Japanese)")} v={v} lang="ja" area={5} />
          <Field name="mistakesVi" label={t("⚠️ Lỗi hay gặp của người Việt", "⚠️ ベトナム人によくある間違い", "⚠️ Common mistakes for Vietnamese speakers")} v={v} lang="vi" area={4} />
          <Field name="mistakesJa" label={t("⚠️ 日本人によくある間違い", "⚠️ 日本人によくある間違い", "⚠️ Common mistakes for Japanese speakers")} v={v} lang="ja" area={4} />
        </div>
        <div className="space-y-3">
          <Field name="examples" label={t("🔊 Câu ví dụ", "🔊 例文", "🔊 Examples")} hint={t("Mỗi dòng: câu tiếng Anh | dịch Việt | dịch Nhật", "1行ずつ：英文 | ベトナム語訳 | 日本語訳", "Each line: English sentence | Vietnamese | Japanese")} v={v} area={8} />
          <Field name="exercises" label={t("✏️ Bài tập", "✏️ 練習問題", "✏️ Exercises")} hint={t(EXERCISE_HELP, EXERCISE_HELP_JA, EXERCISE_HELP_EN)} v={v} area={14} mono />
        </div>
      </div>
      <HiddenBox checked={v.hidden === "on"} />
      <Status state={state} />
      <SaveButton pending={pending} />
    </form>
  );
}

export function ReadingForm({ reading, levels }: { reading: Reading; levels: Lv[] }) {
  const t = useT();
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
        <Field name="body" label={t("📰 Bài đọc tiếng Anh", "📰 英文", "📰 English text")} hint={t("Dòng trống ngăn cách các đoạn. Mỗi câu có giọng AI riêng.", "空行で段落を区切ります。文ごとに AI 音声が作られます。", "A blank line separates paragraphs. Each sentence gets its own AI voice.")} v={v} lang="en" area={16} />
        <Field name="translationVi" label={t("Bản dịch tiếng Việt", "ベトナム語訳", "Vietnamese translation")} hint={t("Chia đoạn giống bài đọc.", "本文と同じように段落を分けます。", "Split paragraphs the same way as the text.")} v={v} lang="vi" area={16} />
        <Field name="translationJa" label={t("Bản dịch tiếng Nhật", "日本語訳", "Japanese translation")} hint={t("Chia đoạn giống bài đọc.", "本文と同じように段落を分けます。", "Split paragraphs the same way as the text.")} v={v} lang="ja" area={16} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Field name="glossary" label={t("📒 Từ mới", "📒 新出単語", "📒 New words")} hint={t("Mỗi dòng: từ hoặc cụm từ | nghĩa Việt | nghĩa Nhật", "1行ずつ：単語・フレーズ | ベトナム語の意味 | 日本語の意味", "Each line: word or phrase | Vietnamese | Japanese")} v={v} area={6} />
          <Field name="noteVi" label={t("📘 Ghi chú ngữ pháp (Việt)", "📘 文法メモ（ベトナム語）", "📘 Grammar note (Vietnamese)")} v={v} lang="vi" area={3} />
          <Field name="noteJa" label={t("📘 Ghi chú ngữ pháp (Nhật)", "📘 文法メモ（日本語）", "📘 Grammar note (Japanese)")} v={v} lang="ja" area={3} />
          <Field name="grammarIds" label={t("Bài ngữ pháp liên quan", "関連する文法レッスン", "Related grammar lessons")} hint={t("Mã bài, cách nhau bằng dấu phẩy (xem ở danh sách ngữ pháp). Ví dụ: a1-be, a1-present-simple", "レッスン ID をカンマ区切りで（文法一覧で確認）。例：a1-be, a1-present-simple", "Lesson IDs separated by commas (see the grammar list). E.g. a1-be, a1-present-simple")} v={v} mono />
        </div>
        <Field name="questions" label={t("❓ Câu hỏi", "❓ 問題", "❓ Questions")} hint={t(EXERCISE_HELP, EXERCISE_HELP_JA, EXERCISE_HELP_EN)} v={v} area={12} mono />
      </div>
      <HiddenBox checked={v.hidden === "on"} />
      <Status state={state} />
      <SaveButton pending={pending} />
    </form>
  );
}

export function DialogueForm({ dialogue, levels }: { dialogue: Dialogue; levels: Lv[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveDialogue, null);
  const v: Record<string, string> = {
    title_en: dialogue.title.en,
    title_vi: dialogue.title.vi,
    title_ja: dialogue.title.ja,
    emoji: dialogue.emoji,
    voices: dialogue.voices,
    lines: dialogue.lines,
    questions: dialogue.questions,
    ...(dialogue.hidden ? { hidden: "on" } : {}),
    levelId: dialogue.levelId,
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-4">
      <input type="hidden" name="id" value={dialogue.id} />
      <div className="grid gap-3 sm:grid-cols-[7rem_5rem_1fr_1fr_1fr]">
        <LevelSelect levels={levels} value={v.levelId} />
        <Field name="emoji" label="Emoji" v={v} />
        <TitleFields v={v} />
      </div>
      <Field
        name="voices"
        label={t("🎙️ Giọng của người nói", "🎙️ 話し手の声", "🎙️ Speaker voices")}
        hint={t("Ví dụ: Lan=f, Kenji=m  (f: giọng nữ, m: giọng nam). Bỏ trống: người nói đầu tiên giọng nữ, người sau giọng nam.", "例：Lan=f, Kenji=m（f：女性、m：男性）。空欄なら最初の話し手が女性、次が男性になります。", "E.g. Lan=f, Kenji=m  (f: female, m: male). Blank: the first speaker is female, the next male.")}
        v={v}
        mono
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Field
          name="lines"
          label={t("💬 Lời thoại", "💬 セリフ", "💬 Lines")}
          hint={t("Mỗi dòng: Tên: câu tiếng Anh | dịch Việt | dịch Nhật. Mỗi câu có giọng AI riêng.", "1行ずつ：名前: 英文 | ベトナム語訳 | 日本語訳。文ごとに AI 音声が作られます。", "Each line: Name: English sentence | Vietnamese | Japanese. Each sentence gets its own AI voice.")}
          v={v}
          area={18}
        />
        <Field name="questions" label={t("❓ Câu hỏi", "❓ 問題", "❓ Questions")} hint={t(EXERCISE_HELP, EXERCISE_HELP_JA, EXERCISE_HELP_EN)} v={v} area={12} mono />
      </div>
      <HiddenBox checked={v.hidden === "on"} />
      <Status state={state} />
      <SaveButton pending={pending} />
    </form>
  );
}

export function LessonMove({ kind, id, first, last }: { kind: LessonKind; id: string; first: boolean; last: boolean }) {
  const t = useT();
  return (
    <form action={moveLessonAction} className="flex shrink-0 flex-col">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <button name="dir" value="up" disabled={first} aria-label={t("Lên trên", "上へ", "Move up")} className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▲
      </button>
      <button name="dir" value="down" disabled={last} aria-label={t("Xuống dưới", "下へ", "Move down")} className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▼
      </button>
    </form>
  );
}
