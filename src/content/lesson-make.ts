import type { Dialogue, GrammarLesson, Reading } from "./lesson-parse";

type T3 = [en: string, vi: string, ja: string];

/** Viết gọn một bài ngữ pháp */
export function G(
  id: string,
  levelId: string,
  [en, vi, ja]: T3,
  p: { s: string; vi: string; ja: string; ex: string; mvi: string; mja: string; q: string },
): GrammarLesson {
  const t = (x: string) => x.trim();
  return {
    id,
    levelId,
    title: { en, vi, ja },
    structure: t(p.s),
    explainVi: t(p.vi),
    explainJa: t(p.ja),
    examples: t(p.ex),
    mistakesVi: t(p.mvi),
    mistakesJa: t(p.mja),
    exercises: t(p.q),
  };
}

/** Viết gọn một bài đọc */
export function R(
  id: string,
  levelId: string,
  [en, vi, ja]: T3,
  emoji: string,
  p: { body: string; vi: string; ja: string; gloss: string; nvi: string; nja: string; g: string; q: string },
): Reading {
  const t = (x: string) => x.trim();
  return {
    id,
    levelId,
    title: { en, vi, ja },
    emoji,
    body: t(p.body),
    translationVi: t(p.vi),
    translationJa: t(p.ja),
    glossary: t(p.gloss),
    noteVi: t(p.nvi),
    noteJa: t(p.nja),
    grammarIds: p.g,
    questions: t(p.q),
  };
}

/** Viết gọn một hội thoại nghe */
export function DL(id: string, levelId: string, [en, vi, ja]: T3, emoji: string, voices: string, lines: string, questions: string): Dialogue {
  return { id, levelId, title: { en, vi, ja }, emoji, voices, lines: lines.trim(), questions: questions.trim() };
}
