import { describe, expect, it } from "vitest";
import { youtubeId } from "./youtube";

describe("link YouTube", () => {
  it("lấy được mã video từ các kiểu link", () => {
    const id = "dQw4w9WgXcQ";
    for (const l of [
      id,
      `https://www.youtube.com/watch?v=${id}`,
      `https://m.youtube.com/watch?v=${id}&t=10s`,
      `youtube.com/watch?v=${id}`,
      `https://youtu.be/${id}?si=abc`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube-nocookie.com/embed/${id}`,
    ]) {
      expect(youtubeId(l), l).toBe(id);
    }
  });
  it("từ chối link khác", () => {
    for (const l of ["", "hello", "https://example.com/watch?v=dQw4w9WgXcQ", "https://www.youtube.com/watch?v=short"]) {
      expect(youtubeId(l), l).toBeNull();
    }
  });
});
