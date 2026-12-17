import type { VocabTopic } from "./vocab";

/** id của từ: <chủ đề>.<từ tiếng Anh viết thường, nối bằng dấu gạch> */
export const wordId = (topicId: string, en: string) =>
  `${topicId}.${en
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

/**
 * Chủ đề viết gọn, mỗi từ một dòng:
 * "en | ipa | loại từ | nghĩa Việt | nghĩa Nhật | emoji | câu ví dụ | dịch Việt | dịch Nhật"
 * (emoji có thể để trống)
 */
export function parseTopic(id: string, levelId: string, title: VocabTopic["title"], emoji: string, lines: string[]): VocabTopic {
  return {
    id,
    levelId,
    title,
    emoji,
    words: lines.map((line) => {
      const f = line.split("|").map((x) => x.trim());
      if (f.length !== 9) throw new Error(`Dòng từ vựng phải có 9 cột (${f.length}): ${line}`);
      const [en, ipa, pos, vi, ja, e, example, exampleVi, exampleJa] = f;
      return { id: wordId(id, en), en, ipa, pos, vi, ja, emoji: e, example, exampleVi, exampleJa };
    }),
  };
}
