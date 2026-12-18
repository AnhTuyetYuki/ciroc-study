import { describe, expect, it } from "vitest";
import { characterLines } from "@/content/kids";
import { audioKey, VOICES } from "./kid-voices.mjs";

describe("giọng AI khu bé", () => {
  it("tên file cố định theo giọng và câu, bỏ khoảng trắng thừa", () => {
    expect(audioKey("kevin", "Hello!")).toMatch(/^[0-9a-f]{16}$/);
    expect(audioKey("kevin", " Hello! ")).toBe(audioKey("kevin", "Hello!"));
    expect(audioKey("kevin", "Hello!")).not.toBe(audioKey("kevin", "Hello"));
    expect(audioKey("mai", "Hello!")).not.toBe(audioKey("kevin", "Hello!"));
  });

  it("không có hai câu khác nhau trùng tên file", () => {
    for (const c of Object.keys(VOICES) as (keyof typeof VOICES)[]) {
      const byKey = new Map<string, string>();
      for (const text of characterLines()[c]) {
        const key = audioKey(c, text);
        expect(byKey.get(key) ?? text).toBe(text);
        byKey.set(key, text);
      }
    }
  });
});

describe("câu thoại nhân vật", () => {
  it("để trống thì không có câu, {name} được thay bằng tên", async () => {
    const { defaultPhrases, phraseLine, characterLines } = await import("@/content/kids");
    const p = { ...defaultPhrases("kevin"), hello: "", great: "Yay {name}!" };
    expect(phraseLine(p, "hello")).toBe("");
    expect(phraseLine(p, "great", "dog")).toBe("Yay dog!");
    const lines = characterLines(undefined, { kevin: p, lily: defaultPhrases("lily"), mai: defaultPhrases("mai"), umi: defaultPhrases("umi") });
    expect(lines.kevin).not.toContain("");
    expect(lines.kevin).toContain("Yay dog!");
  });
});
