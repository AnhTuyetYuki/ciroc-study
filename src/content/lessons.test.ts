import { describe, expect, it } from "vitest";
import { DEFAULT_LEVELS } from "./vocab";
import {
  exercisesOf,
  lookupKeys,
  orderTokens,
  paragraphs,
  parseExercises,
  parseExamples,
  spokenText,
  splitSentences,
  tokenize,
} from "./lesson-parse";
import { LESSON_PACKS } from "./lessons";

describe("lesson-parse", () => {
  it("đọc 4 dạng bài tập", () => {
    const r = parseExercises(
      [
        "# ghi chú",
        "She ___ a teacher. | is | am | are // giải thích | 説明",
        "điền: I ___ happy. | am",
        "xếp: I am a student. | A student I am.",
        "nghe: cat | cap | cut",
      ].join("\n"),
    );
    expect(typeof r).not.toBe("string");
    const ex = r as Exclude<typeof r, string>;
    expect(ex.map((e) => e.kind)).toEqual(["choice", "fill", "order", "listen"]);
    expect(ex[0].answers[0]).toBe("is");
    expect(ex[0].explainVi).toBe("giải thích");
    expect(ex[0].explainJa).toBe("説明");
    expect(spokenText(ex[0])).toBe("She is a teacher.");
    expect(spokenText(ex[2])).toBe("I am a student.");
    expect(spokenText(ex[3])).toBe("cat");
  });

  it("báo lỗi câu thiếu đáp án", () => {
    expect(typeof parseExercises("She ___ a teacher. | is")).toBe("string");
    expect(typeof parseExercises("điền: no blank here | x")).toBe("string");
  });

  it("tách đoạn, câu, từ", () => {
    expect(paragraphs("a\n\n b \n\n\n")).toEqual(["a", "b"]);
    expect(splitSentences("Mr. Tanaka is here. It costs 3.5 dollars! Really?")).toEqual([
      "Mr. Tanaka is here.",
      "It costs 3.5 dollars!",
      "Really?",
    ]);
    expect(tokenize("I'm fine.").filter((t) => t.word).map((t) => t.text)).toEqual(["I'm", "fine"]);
    expect(orderTokens("I am a student.").end).toBe(".");
    expect(lookupKeys("studies")).toContain("study");
    expect(lookupKeys("running")).toContain("run");
  });
});

describe("lesson content", () => {
  const levels = new Set(DEFAULT_LEVELS.map((l) => l.id));
  const grammar = LESSON_PACKS.flatMap((p) => p.grammar ?? []);
  const readings = LESSON_PACKS.flatMap((p) => p.readings ?? []);
  const gIds = new Set(grammar.map((g) => g.id));

  it("mã bài không trùng, cấp độ có thật", () => {
    expect(gIds.size).toBe(grammar.length);
    expect(new Set(readings.map((r) => r.id)).size).toBe(readings.length);
    for (const l of [...grammar, ...readings]) expect(levels.has(l.levelId), l.id).toBe(true);
  });

  it("bài ngữ pháp đủ nội dung và bài tập hợp lệ", () => {
    for (const g of grammar) {
      expect(g.title.en && g.title.vi && g.title.ja, g.id).toBeTruthy();
      expect(g.structure && g.explainVi && g.explainJa, g.id).toBeTruthy();
      const ex = parseExamples(g.examples);
      expect(ex.length, g.id).toBeGreaterThanOrEqual(3);
      for (const e of ex) expect(e.en && e.vi && e.ja, `${g.id}: ${e.en}`).toBeTruthy();
      const r = parseExercises(g.exercises);
      expect(typeof r, `${g.id}: ${r}`).not.toBe("string");
      expect(exercisesOf(g.exercises).length, g.id).toBeGreaterThanOrEqual(6);
    }
  });

  it("bài đọc đủ nội dung, câu hỏi hợp lệ, liên kết ngữ pháp đúng", () => {
    for (const r of readings) {
      expect(r.title.en && r.title.vi && r.title.ja && r.body, r.id).toBeTruthy();
      expect(r.translationVi && r.translationJa, r.id).toBeTruthy();
      const q = parseExercises(r.questions);
      expect(typeof q, `${r.id}: ${q}`).not.toBe("string");
      expect(exercisesOf(r.questions).length, r.id).toBeGreaterThanOrEqual(4);
      for (const g of r.grammarIds.split(",").filter(Boolean)) expect(gIds.has(g.trim()), `${r.id} → ${g}`).toBe(true);
      const n = paragraphs(r.body).length;
      for (const t of [r.translationVi, r.translationJa]) {
        const m = paragraphs(t).length;
        expect(m === n || m === 1, `${r.id}: ${n} đoạn, bản dịch ${m}`).toBe(true);
      }
    }
  });
});
