/**
 * Ngữ pháp và đọc hiểu: nội dung mặc định, chép vào cơ sở dữ liệu theo từng "gói" (mỗi gói một lần).
 * Sau đó sửa ở Quản lý → Ngữ pháp / Đọc hiểu. Thêm nội dung: thêm gói mới vào cuối LESSON_PACKS.
 */
import type { GrammarLesson, Reading } from "./lesson-parse";
import { SAMPLE_GRAMMAR, SAMPLE_READINGS } from "./lessons-sample";

export type LessonPack = { id: string; grammar?: GrammarLesson[]; readings?: Reading[] };

export const LESSON_PACKS: LessonPack[] = [{ id: "lessons-sample-2026-12", grammar: SAMPLE_GRAMMAR, readings: SAMPLE_READINGS }];
