/**
 * Ngữ pháp và đọc hiểu: nội dung mặc định, chép vào cơ sở dữ liệu theo từng "gói" (mỗi gói một lần).
 * Sau đó sửa ở Quản lý → Ngữ pháp / Đọc hiểu. Thêm nội dung: thêm gói mới vào cuối LESSON_PACKS.
 */
import type { Dialogue, GrammarLesson, Reading } from "./lesson-parse";
import { DIALOGUES } from "./lessons-dialogues";
import { GRAMMAR_A1 } from "./lessons-grammar-a1";
import { GRAMMAR_A2 } from "./lessons-grammar-a2";
import { GRAMMAR_B1 } from "./lessons-grammar-b1";
import { GRAMMAR_B2C1 } from "./lessons-grammar-b2c1";
import { READINGS_A1, READINGS_A2 } from "./lessons-reading-a1a2";
import { READINGS_B1 } from "./lessons-reading-b1";
import { READINGS_B2, READINGS_C1 } from "./lessons-reading-b2c1";
import { SAMPLE_GRAMMAR, SAMPLE_READINGS } from "./lessons-sample";

export type LessonPack = { id: string; grammar?: GrammarLesson[]; readings?: Reading[]; dialogues?: Dialogue[] };

export const LESSON_PACKS: LessonPack[] = [
  { id: "lessons-sample-2026-12", grammar: SAMPLE_GRAMMAR, readings: SAMPLE_READINGS },
  // Đợt E: 36 bài ngữ pháp, 25 bài đọc (A1 → C1)
  {
    id: "lessons-content-2026-12",
    grammar: [...GRAMMAR_A1, ...GRAMMAR_A2, ...GRAMMAR_B1, ...GRAMMAR_B2C1],
    readings: [...READINGS_A1, ...READINGS_A2, ...READINGS_B1, ...READINGS_B2, ...READINGS_C1],
  },
  // Giai đoạn 4: 25 hội thoại nghe (5 mỗi cấp)
  { id: "dialogues-2026-12", dialogues: DIALOGUES },
];
