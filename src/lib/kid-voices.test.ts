import { describe, expect, it } from "vitest";
import { kidLines } from "@/content/kids";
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
      for (const tri of kidLines()) {
        const text = tri[VOICES[c].lang].trim();
        const key = audioKey(c, text);
        expect(byKey.get(key) ?? text).toBe(text);
        byKey.set(key, text);
      }
    }
  });
});
