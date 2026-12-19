import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KID_CATEGORIES, MORE_PACK, questionFor, specialPicture, twemojiFile } from "./kids";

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
      for (const tri of [o.name, questionFor(c, o)]) {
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
    for (const e of [...KID_CATEGORIES.map((c) => c.emoji), ...all.map(({ o }) => o.emoji)].filter((x) => !specialPicture(x))) {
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

describe("gói bổ sung", () => {
  it("hình đặc biệt đều đọc được", () => {
    for (const c of KID_CATEGORIES) for (const o of c.objects) if (o.emoji.startsWith("[")) expect(specialPicture(o.emoji), o.id).not.toBeNull();
    expect(specialPicture("[clock:1:05]")).toEqual({ kind: "clock", h: 1, m: 5 });
    expect(specialPicture("[clock:13:00]")).toBeNull();
    expect(specialPicture("[shape:blob]")).toBeNull();
  });
  it("có 26 danh mục, id không trùng, mọi id của gói đều có thật", () => {
    expect(KID_CATEGORIES.length).toBe(26);
    const ids = KID_CATEGORIES.flatMap((c) => c.objects.map((o) => o.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of MORE_PACK.objects) expect(ids, id).toContain(id);
  });
  it("tiếng kêu có ít nhất một ngôn ngữ", () => {
    for (const c of KID_CATEGORIES) for (const o of c.objects) if (o.sound) expect(Object.values(o.sound).some((x) => x.trim()), o.id).toBe(true);
  });
});

describe("trò Bé nói gì nhỉ?", () => {
  it("mọi câu chào hỏi có tình huống, hình tình huống có sẵn, tình huống trỏ tới đồ vật có thật", async () => {
    const { KID_CATEGORIES, SCENE_PACK, sceneObjects, twemojiFile } = await import("./kids");
    const g = KID_CATEGORIES.find((c) => c.id === "greetings")!;
    expect(sceneObjects(g).length).toBe(g.objects.length);
    const ids = new Set(KID_CATEGORIES.flatMap((c) => c.objects.map((o) => o.id)));
    for (const [id, sc] of Object.entries(SCENE_PACK.scenes)) {
      expect(ids.has(id), id).toBe(true);
      expect(fs.existsSync(path.join(__dirname, "../../public/twemoji", twemojiFile(sc.emoji))), `${id} ${sc.emoji}`).toBe(true);
      expect(sc.text.en && sc.text.vi && sc.text.ja, id).toBeTruthy();
    }
  });
});
