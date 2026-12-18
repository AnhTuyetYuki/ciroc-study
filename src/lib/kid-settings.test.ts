import { describe, expect, it } from "vitest";
import { normalizeCharacters, parseKidSettings, toggleCharacter } from "./kid-settings";

describe("cài đặt nhân vật", () => {
  it("đọc được dạng cũ và dạng mới", () => {
    expect(normalizeCharacters("all")).toEqual(["kevin", "lily", "mai", "umi"]);
    expect(normalizeCharacters("mai")).toEqual(["mai"]);
    expect(normalizeCharacters(["umi", "kevin", "xx"])).toEqual(["kevin", "umi"]);
    expect(normalizeCharacters([])).toEqual(["kevin", "lily", "mai", "umi"]);
    expect(parseKidSettings('{"kid":{"characters":"umi"}}').characters).toEqual(["umi"]);
  });
  it("bật/tắt nhân vật, luôn còn ít nhất 1", () => {
    expect(toggleCharacter(["kevin", "mai"], "umi")).toEqual(["kevin", "mai", "umi"]);
    expect(toggleCharacter(["kevin", "mai"], "kevin")).toEqual(["mai"]);
    expect(toggleCharacter(["mai"], "mai")).toEqual(["mai"]);
  });
});
