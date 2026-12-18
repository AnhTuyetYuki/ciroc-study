import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KID_CATEGORIES, questionFor, twemojiFile } from "./kids";

const all = KID_CATEGORIES.flatMap((c) => c.objects.map((o) => ({ c, o })));

describe("nội dung khu bé", () => {
  it("id danh mục và đối tượng không trùng", () => {
    const cats = KID_CATEGORIES.map((c) => c.id);
    expect(new Set(cats).size).toBe(cats.length);
    const ids = all.map(({ o }) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("đủ 3 ngôn ngữ cho tên, tiếng kêu và câu hỏi", () => {
    for (const { c, o } of all) {
      for (const tri of [o.name, questionFor(c, o), ...(o.sound ? [o.sound] : [])]) {
        expect(tri.en.trim(), o.id).not.toBe("");
        expect(tri.vi.trim(), o.id).not.toBe("");
        expect(tri.ja.trim(), o.id).not.toBe("");
      }
    }
  });

  it("mỗi danh mục có ít nhất 6 đối tượng (đủ cho trò chơi 6 hình)", () => {
    for (const c of KID_CATEGORIES) expect(c.objects.length, c.id).toBeGreaterThanOrEqual(6);
  });

  it("trong một danh mục không có hai đối tượng cùng hình", () => {
    for (const c of KID_CATEGORIES) {
      const e = c.objects.map((o) => o.emoji);
      expect(new Set(e).size, c.id).toBe(e.length);
    }
  });

  it("mọi hình đã được chép vào public/twemoji (chạy npm run sync:emoji)", () => {
    const dir = path.join(__dirname, "../../public/twemoji");
    for (const e of [...KID_CATEGORIES.map((c) => c.emoji), ...all.map(({ o }) => o.emoji)]) {
      expect(fs.existsSync(path.join(dir, twemojiFile(e))), `${e} → ${twemojiFile(e)}`).toBe(true);
    }
  });
});

describe("cách đọc riêng", () => {
  it("số 2, 5 tiếng Nhật đọc kéo dài, chữ hiển thị giữ nguyên", async () => {
    const { KID_CATEGORIES, spokenName, characterLines } = await import("./kids");
    const two = KID_CATEGORIES.flatMap((c) => c.objects).find((o) => o.id === "numbers.2")!;
    expect(two.name.ja).toBe("に");
    expect(spokenName(two)).toEqual({ en: "two", vi: "hai", ja: "にー" });
    const ja = characterLines().umi;
    expect(ja).toContain("にーは どこ？");
    expect(ja).not.toContain("に");
    expect(ja).not.toContain("ご");
  });
});

describe("Lily (Anh-Anh)", () => {
  it("nói tên Anh-Anh khi có, còn lại giống Kevin", async () => {
    const { KID_CATEGORIES, characterLines, textFor, spokenName } = await import("./kids");
    const cookie = KID_CATEGORIES.flatMap((c) => c.objects).find((o) => o.id.endsWith(".cookie"))!;
    expect(textFor("lily", spokenName(cookie))).toBe("biscuit");
    expect(textFor("kevin", spokenName(cookie))).toBe("cookie");
    const lily = characterLines().lily;
    const kevin = characterLines().kevin;
    expect(lily).toContain("biscuit");
    expect(lily).toContain("Where is the biscuit?");
    expect(lily).toContain("Who is having a bath?");
    expect(lily).toContain("Hello! I'm Lily!");
    expect(lily).toContain("dog");
    expect(kevin).toContain("cookie");
    expect(kevin).not.toContain("biscuit");
  });
});
