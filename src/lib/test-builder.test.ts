import { describe, expect, it } from "vitest";
import { DIALOGUES } from "@/content/lessons-dialogues";
import { LESSON_PACKS } from "@/content/lessons";
import { VOCAB_PACKS } from "@/content/vocab";
import { buildMission, buildTest, parseLength, SECTIONS, TEST_LENGTHS } from "./test-builder";

/** Bộ sinh số giả ngẫu nhiên cố định (kết quả lặp lại được) */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const grammar = LESSON_PACKS.flatMap((p) => p.grammar ?? []);
const readings = LESSON_PACKS.flatMap((p) => p.readings ?? []);

function contentOf(levelId: string) {
  const words = new Map(
    VOCAB_PACKS.flatMap((p) => p.topics ?? [])
      .filter((t) => t.levelId === levelId)
      .flatMap((t) => t.words)
      .map((w) => [w.id, w]),
  );
  return {
    words: [...words.values()],
    grammar: grammar.filter((g) => g.levelId === levelId),
    readings: readings.filter((r) => r.levelId === levelId),
    dialogues: DIALOGUES.filter((d) => d.levelId === levelId),
  };
}

describe("kiểm tra tổng hợp", () => {
  it("đủ số câu, đủ 5 phần, đáp án hợp lệ, ở mọi cấp và mọi độ dài", () => {
    for (const lv of ["a1", "a2", "b1", "b2", "c1"])
      for (const n of TEST_LENGTHS) {
        const qs = buildTest(contentOf(lv), n, { variety: "uk", explain: "both", rand: seeded(n + lv.charCodeAt(0)) });
        expect(qs, `${lv} ${n}`).toHaveLength(n);
        expect(new Set(qs.map((q) => q.section)), `${lv} ${n}`).toEqual(new Set(SECTIONS));
        expect(new Set(qs.map((q) => q.id)).size).toBe(n);
        for (const q of qs) {
          expect(q.options.length, `${lv} ${q.id}`).toBeGreaterThanOrEqual(3);
          expect(q.options.length).toBeLessThanOrEqual(4);
          expect(new Set(q.options.map((o) => o.toLowerCase())).size, `${lv} ${q.id} ${q.options}`).toBe(q.options.length);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.options.length);
          if (q.section === "listening") expect(q.dialogue?.lines.length).toBeGreaterThan(0);
          if (q.section === "reading") expect(q.passage?.text).toBeTruthy();
          if (q.section === "vocab") expect(q.wordId).toBeTruthy();
          expect(q.prompt || q.speak, `${lv} ${q.id}`).toBeTruthy();
        }
      }
  });

  it("cấp độ ít nội dung: bù bằng phần khác", () => {
    const c = contentOf("a1");
    const qs = buildTest({ ...c, readings: [], dialogues: [] }, 10, { variety: "us", explain: "vi", rand: seeded(3) });
    expect(qs).toHaveLength(10);
    expect(qs.some((q) => q.section === "listening" || q.section === "reading")).toBe(false);
  });

  it("nghĩa theo ngôn ngữ giải thích", () => {
    const qs = buildTest(contentOf("a1"), 30, { variety: "uk", explain: "ja", rand: seeded(7) });
    const m = qs.find((q) => q.ask === "meaning");
    expect(m).toBeTruthy();
    expect(m!.options.join("")).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  });

  it("nhiệm vụ mỗi ngày: 5 từ đúng thứ tự, rồi phát âm, ngữ pháp, nghe", () => {
    for (const lv of ["a1", "b2", "c1"]) {
      const c = contentOf(lv);
      const targets = c.words.slice(10, 15);
      const qs = buildMission(c, targets, { variety: "uk", explain: "both", rand: seeded(11) });
      expect(qs.map((q) => q.section), lv).toEqual(["vocab", "vocab", "vocab", "vocab", "vocab", "ipa", "grammar", "listening"]);
      expect(qs.slice(0, 5).map((q) => q.wordId)).toEqual(targets.map((w) => w.id));
      for (const q of qs) expect(q.answer).toBeLessThan(q.options.length);
    }
    // ít từ: bù bằng ngữ pháp / nghe, không bao giờ có đọc hiểu
    const c = contentOf("a1");
    const qs = buildMission(c, c.words.slice(0, 2), { variety: "us", explain: "vi", rand: seeded(5) });
    expect(qs.filter((q) => q.section === "vocab")).toHaveLength(2);
    expect(qs).toHaveLength(5);
    expect(qs.some((q) => q.section === "reading")).toBe(false);
  });

  it("độ dài bài", () => {
    expect(parseLength("20")).toBe(20);
    expect(parseLength("7")).toBe(10);
    expect(parseLength(undefined)).toBe(10);
  });
});
