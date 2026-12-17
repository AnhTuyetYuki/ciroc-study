import { describe, expect, it } from "vitest";
import { BASIC_TOPICS } from "./vocab-basic";
import { DEFAULT_IPA, DEFAULT_LEVELS, DEFAULT_PAIRS, VOCAB_PACKS, sameAnswer, showJa, showVi } from "./vocab";

describe("vocab content", () => {
  it("sameAnswer bỏ qua hoa thường, dấu câu và khoảng trắng", () => {
    expect(sameAnswer("Ice cream", " ice  cream ")).toBe(true);
    expect(sameAnswer("don’t", "don't")).toBe(true);
    expect(sameAnswer("dog.", "dog")).toBe(true);
    expect(sameAnswer("dog", "dot")).toBe(false);
    expect(sameAnswer("", "")).toBe(false);
  });

  it("chế độ giải thích", () => {
    expect([showVi("both"), showJa("both")]).toEqual([true, true]);
    expect([showVi("vi"), showJa("vi")]).toEqual([true, false]);
    expect([showVi("ja"), showJa("ja")]).toEqual([false, true]);
  });

  it("có 44 âm IPA không trùng và mỗi âm có ví dụ", () => {
    expect(DEFAULT_IPA).toHaveLength(44);
    expect(new Set(DEFAULT_IPA.map((s) => s.symbol)).size).toBe(44);
    for (const s of DEFAULT_IPA) expect(s.examples.length).toBeGreaterThan(0);
  });

  it("mã không trùng, chủ đề trỏ đúng cấp độ", () => {
    const levels = new Set(DEFAULT_LEVELS.map((l) => l.id));
    expect(levels.size).toBe(DEFAULT_LEVELS.length);
    const words = new Set<string>();
    for (const pack of VOCAB_PACKS)
      for (const t of pack.topics ?? []) {
        expect(levels.has(t.levelId)).toBe(true);
        for (const w of t.words) {
          expect(words.has(w.id), w.id).toBe(false);
          words.add(w.id);
          expect(w.vi && w.ja, w.id).toBeTruthy();
        }
      }
    // id cũ giữ nguyên để không mất tiến độ
    expect(words.has("animals.dog")).toBe(true);
    expect(BASIC_TOPICS.length).toBeGreaterThan(0);
    expect(DEFAULT_PAIRS.length).toBeGreaterThan(0);
  });
});
