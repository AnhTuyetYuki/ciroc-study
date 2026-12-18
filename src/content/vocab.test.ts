import { describe, expect, it } from "vitest";
import { BASIC_TOPICS } from "./vocab-basic";
import { DEFAULT_IPA, DEFAULT_LEVELS, DEFAULT_PAIRS, VOCAB_PACKS, sameAnswer, showJa, showVi } from "./vocab";
import { UK_PACKS } from "./vocab-uk";
import { UK_WORDS } from "./vocab-uk-words";
import { exampleFor, ipaFor, ukSpell, wordFor } from "./accent";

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

  it("mã không trùng trong mỗi gói, chủ đề trỏ đúng cấp độ", () => {
    const levels = new Set(DEFAULT_LEVELS.map((l) => l.id));
    expect(levels.size).toBe(DEFAULT_LEVELS.length);
    for (const pack of VOCAB_PACKS) {
      const topics = new Set<string>();
      const words = new Set<string>();
      for (const t of pack.topics ?? []) {
        expect(levels.has(t.levelId), t.id).toBe(true);
        expect(topics.has(t.id), t.id).toBe(false);
        topics.add(t.id);
        for (const w of t.words) {
          expect(words.has(w.id), w.id).toBe(false);
          words.add(w.id);
          expect(w.vi && w.ja, w.id).toBeTruthy();
        }
      }
      const pairs = new Set<string>();
      for (const x of pack.pairs ?? []) {
        expect(pairs.has(x.id), x.id).toBe(false);
        pairs.add(x.id);
      }
    }
    // id cũ giữ nguyên để không mất tiến độ
    expect(BASIC_TOPICS.flatMap((t) => t.words).some((w) => w.id === "animals.dog")).toBe(true);
    expect(DEFAULT_PAIRS.length).toBeGreaterThan(0);
  });

  it("gói đợt C: đủ phiên âm, câu ví dụ có dịch, đủ hướng dẫn 44 âm", () => {
    const pack = VOCAB_PACKS.find((p) => p.id === "content-2026-12")!;
    const all = (pack.topics ?? []).flatMap((t) => t.words.map((w) => ({ ...w, level: t.levelId })));
    for (const w of all) {
      expect(w.ipa, w.id).toBeTruthy();
      expect(w.ipa, w.id).not.toMatch(/[\/ɡ]/);
      expect(w.pos, w.id).toBeTruthy();
      expect(w.example && w.exampleVi && w.exampleJa, w.id).toBeTruthy();
    }
    const count = (lv: string) => all.filter((w) => w.level === lv).length;
    expect(count("a1")).toBeGreaterThanOrEqual(300);
    expect(count("b2") + count("c1")).toBeGreaterThanOrEqual(280);
    // không trùng từ tiếng Anh trong cùng cấp (tránh 2 đáp án giống nhau)
    for (const lv of ["a1", "b2", "c1"]) {
      const ens = all.filter((w) => w.level === lv).map((w) => w.en.toLowerCase());
      const dup = ens.filter((e, i) => ens.indexOf(e) !== i && e !== "orange");
      expect(dup, lv).toEqual([]);
    }
    for (const s of pack.ipa ?? []) expect(s.howtoVi && s.howtoJa && s.noteVi && s.noteJa, s.id).toBeTruthy();
    expect(pack.ipa).toHaveLength(44);
    const allPairs = new Set([...DEFAULT_PAIRS, ...(pack.pairs ?? [])].map((p) => p.id));
    expect(allPairs.size).toBe(DEFAULT_PAIRS.length + (pack.pairs ?? []).length);
    expect(allPairs.size).toBeGreaterThanOrEqual(60);
  });

  it("gói đợt E: A2, B1 đủ nội dung, không trùng từ trong cùng cấp", () => {
    const pack = VOCAB_PACKS.find((p) => p.id === "content-a2b1-2026-12")!;
    const all = (pack.topics ?? []).flatMap((t) => t.words.map((w) => ({ ...w, level: t.levelId })));
    for (const w of all) {
      expect(w.ipa, w.id).toBeTruthy();
      expect(w.ipa, w.id).not.toMatch(/[\/ɡ]/);
      expect(w.pos && w.emoji, w.id).toBeTruthy();
      expect(w.example && w.exampleVi && w.exampleJa, w.id).toBeTruthy();
    }
    for (const lv of ["a2", "b1"]) {
      const ens = all.filter((w) => w.level === lv).map((w) => w.en.toLowerCase());
      expect(ens.length, lv).toBeGreaterThanOrEqual(150);
      expect(ens.filter((e, i) => ens.indexOf(e) !== i), lv).toEqual([]);
    }
  });

  it("gói bổ sung (đợt F): đủ nội dung, không trùng với từ đã có ở mọi cấp", () => {
    const seen = new Set<string>();
    const topicIds = new Set<string>();
    for (const pack of VOCAB_PACKS) {
      const isMore = pack.id.startsWith("more-");
      const words = (pack.topics ?? []).flatMap((t) => t.words.map((w) => ({ ...w, level: t.levelId, topic: t.id })));
      if (isMore) {
        for (const t of pack.topics ?? []) {
          expect(topicIds.has(t.id), t.id).toBe(false);
          expect(t.words.length, t.id).toBeGreaterThanOrEqual(10);
        }
        for (const w of words) {
          expect(w.ipa, w.id).toBeTruthy();
          expect(w.ipa, w.id).not.toMatch(/[\/ɡ]/);
          expect(w.pos && w.emoji && w.vi && w.ja, w.id).toBeTruthy();
          expect(w.example && w.exampleVi && w.exampleJa, w.id).toBeTruthy();
          expect(seen.has(w.en.toLowerCase()), `${w.id} bị trùng`).toBe(false);
          seen.add(w.en.toLowerCase());
        }
        const ids = words.map((w) => w.id);
        expect(ids.filter((x, i) => ids.indexOf(x) !== i), pack.id).toEqual([]);
      }
      for (const w of words) seen.add(w.en.toLowerCase());
      for (const t of pack.topics ?? []) topicIds.add(t.id);
    }
  });

  it("Anh-Anh: mọi từ mặc định có phiên âm Anh-Anh hợp lệ, cách viết và 44 âm", () => {
    const all = new Set(VOCAB_PACKS.flatMap((p) => (p.topics ?? []).flatMap((t) => t.words.map((w) => w.en.toLowerCase()))));
    for (const k of all) expect(UK_WORDS[k]?.ipa, k).toBeTruthy();
    for (const [k, v] of Object.entries(UK_WORDS)) {
      expect(all.has(k), `${k} không có trong từ vựng`).toBe(true);
      expect(v.ipa, k).not.toMatch(/[\/ɡɹɐɛ]/);
    }
    expect(UK_WORDS.apartment.en).toBe("flat");
    expect(UK_WORDS.neighbor.en).toBe("neighbour");
    expect(UK_WORDS.hot.ipa).toBe("hɒt");
    const ids = new Set(DEFAULT_IPA.map((s) => s.id));
    for (const u of UK_PACKS[0].ipa) if (u.accent !== "uk") expect(ids.has(u.id), u.id).toBe(true);
    expect(UK_PACKS[0].ipa.some((u) => u.accent === "uk" && u.symbol === "ɒ")).toBe(true);
  });

  it("ukSpell và chọn từ theo giọng", () => {
    expect(ukSpell("My favorite color is gray.")).toBe("My favourite colour is grey.");
    expect(ukSpell("We organized the center.")).toBe("We organised the centre.");
    expect(ukSpell("Check the tires.")).toBe("Check the tires.");
    const w = { en: "apartment", enUk: "flat", ipa: "əˈpɑrtmənt", ipaUk: "flæt", example: "Our apartment has a nice color." };
    expect(wordFor(w, "uk")).toBe("flat");
    expect(wordFor(w, "us")).toBe("apartment");
    expect(ipaFor(w, "uk")).toBe("flæt");
    expect(exampleFor(w, "uk")).toBe("Our apartment has a nice colour.");
  });
});
