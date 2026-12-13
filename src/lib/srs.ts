/**
 * Ôn tập ngắt quãng kiểu hộp Leitner (đơn giản, dễ hiểu với trẻ em).
 * - Từ mới bắt đầu ở hộp 0.
 * - Trả lời đúng: lên 1 hộp, lần ôn tiếp theo cách xa hơn.
 * - Trả lời sai: về hộp 1, ôn lại vào ngày mai (và trong buổi học hiện tại sẽ gặp lại).
 * - Hộp >= MASTERED_BOX coi như "đã thuộc".
 */

export const MAX_BOX = 6;
export const MASTERED_BOX = 4;
/** Số ngày chờ trước lần ôn kế tiếp, theo hộp sau khi trả lời */
export const INTERVAL_DAYS = [0, 1, 2, 4, 7, 14, 30] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export type CardState = { box: number; dueAt: number };

export function nextState(prev: CardState | undefined, correct: boolean, now: number): CardState {
  const box = correct ? Math.min((prev?.box ?? 0) + 1, MAX_BOX) : 1;
  return { box, dueAt: now + INTERVAL_DAYS[box] * DAY_MS };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return state !== undefined && state.dueAt <= now;
}

export function isMastered(state: CardState | undefined): boolean {
  return (state?.box ?? 0) >= MASTERED_BOX;
}

/** Ngày theo giờ Nhật (YYYY-MM-DD), dùng để tính chuỗi ngày học liên tục */
export function jstDay(ms: number): string {
  return new Date(ms + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Số ngày học liên tục, tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học) */
export function streak(days: Iterable<string>, now: number): number {
  const set = new Set(days);
  let cursor = now;
  if (!set.has(jstDay(cursor))) cursor -= DAY_MS;
  let n = 0;
  while (set.has(jstDay(cursor))) {
    n++;
    cursor -= DAY_MS;
  }
  return n;
}
