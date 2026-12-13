import { describe, expect, it } from "vitest";
import { isDue, isMastered, jstDay, nextState, streak } from "./srs";

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 13, 3, 0, 0); // 12:00 JST

describe("nextState", () => {
  it("từ mới trả lời đúng lên hộp 1, ôn lại sau 1 ngày", () => {
    expect(nextState(undefined, true, now)).toEqual({ box: 1, dueAt: now + DAY });
  });
  it("trả lời sai luôn về hộp 1", () => {
    expect(nextState({ box: 5, dueAt: 0 }, false, now)).toEqual({ box: 1, dueAt: now + DAY });
  });
  it("không vượt quá hộp cao nhất", () => {
    expect(nextState({ box: 6, dueAt: 0 }, true, now).box).toBe(6);
  });
  it("thuộc từ hộp 4", () => {
    expect(isMastered({ box: 3, dueAt: 0 })).toBe(false);
    expect(isMastered({ box: 4, dueAt: 0 })).toBe(true);
    expect(isMastered(undefined)).toBe(false);
  });
  it("đến hạn ôn", () => {
    expect(isDue({ box: 1, dueAt: now }, now)).toBe(true);
    expect(isDue({ box: 1, dueAt: now + 1 }, now)).toBe(false);
    expect(isDue(undefined, now)).toBe(false);
  });
});

describe("streak", () => {
  it("đếm các ngày liên tục theo giờ Nhật", () => {
    const days = [jstDay(now), jstDay(now - DAY), jstDay(now - 2 * DAY), jstDay(now - 4 * DAY)];
    expect(streak(days, now)).toBe(3);
  });
  it("hôm nay chưa học thì tính từ hôm qua", () => {
    expect(streak([jstDay(now - DAY), jstDay(now - 2 * DAY)], now)).toBe(2);
  });
  it("không học thì bằng 0", () => {
    expect(streak([], now)).toBe(0);
  });
  it("ngày đổi lúc 0 giờ JST", () => {
    expect(jstDay(Date.UTC(2026, 11, 12, 15, 0, 0))).toBe("2026-12-13");
  });
});
