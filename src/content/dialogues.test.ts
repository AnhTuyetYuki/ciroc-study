import { describe, expect, it } from "vitest";
import { DEFAULT_LEVELS } from "./vocab";
import { dialogueLines, exercisesOf, parseDialogue, parseExercises } from "./lesson-parse";
import { DIALOGUES } from "./lessons-dialogues";
import { LESSON_PACKS } from "./lessons";

describe("hội thoại nghe", () => {
  it("đọc lời thoại và giọng", () => {
    const r = parseDialogue("Lan: Hi! | Chào! | やあ！\nTom: Hello. | Xin chào. | こんにちは。\n# ghi chú\nLan: Bye.", "Tom=m");
    expect(typeof r).not.toBe("string");
    const d = r as Exclude<typeof r, string>;
    expect(d.speakers).toEqual([
      { name: "Lan", who: "f" },
      { name: "Tom", who: "m" },
    ]);
    expect(d.lines.map((l) => l.who)).toEqual(["f", "m", "f"]);
    expect(d.lines[0]).toMatchObject({ en: "Hi!", vi: "Chào!", ja: "やあ！" });
    // không ghi giọng: người đầu nữ, người sau nam
    expect((parseDialogue("A: x\nB: y", "") as { lines: { who: string }[] }).lines.map((l) => l.who)).toEqual(["f", "m"]);
    expect(parseDialogue("Lan: Hi", "Lan=f, Tom=x")).toMatch(/Tên=f/);
    expect(parseDialogue("no speaker here", "")).toMatch(/Tên:/);
  });

  it("25 hội thoại, 5 mỗi cấp, đủ bản dịch và câu hỏi 4 đáp án", () => {
    expect(DIALOGUES).toHaveLength(25);
    const levels = DEFAULT_LEVELS.map((l) => l.id);
    for (const lv of ["a1", "a2", "b1", "b2", "c1"]) {
      expect(levels).toContain(lv);
      expect(DIALOGUES.filter((d) => d.levelId === lv), lv).toHaveLength(5);
    }
    expect(new Set(DIALOGUES.map((d) => d.id)).size).toBe(25);
    expect(LESSON_PACKS.some((p) => p.dialogues === DIALOGUES)).toBe(true);
    for (const d of DIALOGUES) {
      const r = parseDialogue(d.lines, d.voices);
      expect(typeof r, `${d.id}: ${r}`).not.toBe("string");
      const { speakers, lines } = r as Exclude<typeof r, string>;
      expect(speakers, d.id).toHaveLength(2);
      expect(new Set(speakers.map((s) => s.who)), d.id).toEqual(new Set(["f", "m"]));
      // mọi người nói đều có ghi giọng
      for (const s of speakers) expect(d.voices, `${d.id} ${s.name}`).toContain(`${s.name}=`);
      expect(lines.length, d.id).toBeGreaterThanOrEqual(6);
      for (const l of lines) {
        expect(l.vi, `${d.id}: ${l.en}`).not.toBe("");
        expect(l.ja, `${d.id}: ${l.en}`).not.toBe("");
      }
      const q = parseExercises(d.questions);
      expect(typeof q, `${d.id}: ${q}`).not.toBe("string");
      const qs = exercisesOf(d.questions);
      expect(qs.length, d.id).toBeGreaterThanOrEqual(3);
      for (const e of qs) expect(e.answers.length, `${d.id}: ${e.prompt}`).toBe(4);
      const audio = dialogueLines(d);
      expect(audio.f.length + audio.m.length).toBeGreaterThanOrEqual(lines.length);
      expect(audio.m.length, d.id).toBeGreaterThan(0);
    }
  });
});
