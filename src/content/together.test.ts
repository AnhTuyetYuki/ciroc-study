import { describe, expect, it } from "vitest";
import { characterLines, KID_CATEGORIES, parentAsk, togetherObjects } from "./kids";

describe("học cùng con", () => {
  it("câu hỏi tiếng Anh cho bố mẹ", () => {
    const animals = KID_CATEGORIES.find((c) => c.id === "animals")!;
    const dog = animals.objects[0];
    expect(parentAsk("kevin", dog, "animals")).toBe('Which one says "Woof woof"?');
    const colors = KID_CATEGORIES.find((c) => c.id === "colors")!;
    expect(parentAsk("lily", colors.objects[0], "colors")).toMatch(/^Which one is "/);
    const food = KID_CATEGORIES.find((c) => c.id === "food")!;
    expect(parentAsk("lily", food.objects[0], "food")).toMatch(/ the /);
  });

  it("bỏ câu nói / tình huống; câu hỏi có trong danh sách tạo giọng AI của Kevin và Lily", () => {
    expect(togetherObjects(KID_CATEGORIES.find((c) => c.id === "greetings")!)).toHaveLength(0);
    const lines = characterLines();
    for (const c of KID_CATEGORIES)
      for (const o of togetherObjects(c)) {
        expect(lines.kevin, o.id).toContain(parentAsk("kevin", o, c.id));
        expect(lines.lily, o.id).toContain(parentAsk("lily", o, c.id));
        expect(lines.mai).not.toContain(parentAsk("kevin", o, c.id));
      }
  });
});
