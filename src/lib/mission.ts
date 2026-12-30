import "server-only";
import type { VocabLevel, VocabWord } from "@/content/vocab";
import { db } from "./db";
import { pickSession, recordPractice, saveQuizResult } from "./data";
import { jstDay } from "./srs";
import type { User } from "./users";
import { allWords, listLevels } from "./vocab";

/** Các cấp độ có từ (để chọn làm cấp độ hiện tại) */
export function levelsWithWords(): VocabLevel[] {
  return listLevels().filter((l) => l.topics.some((t) => t.words.length));
}

/** Cấp độ hiện tại của một người (chọn trong ⚙️); chưa chọn hoặc cấp độ đã bị ẩn → cấp thấp nhất */
export function currentLevel(user: Pick<User, "level">): VocabLevel | undefined {
  const levels = levelsWithWords();
  return levels.find((l) => l.id === user.level) ?? levels[0];
}

/** Từ cho nhiệm vụ hôm nay: từ đến hạn ôn (mọi cấp) trước, còn thiếu thì lấy từ mới / từ chưa thuộc của cấp hiện tại */
export function missionWords(userId: number, level: VocabLevel, size = 5): VocabWord[] {
  const byId = new Map(allWords().map((x) => [x.word.id, x.word]));
  const ids = pickSession(userId, undefined, size);
  if (ids.length < size) {
    for (const id of pickSession(userId, level.topics.flatMap((t) => t.words), size * 2)) {
      if (ids.length >= size) break;
      if (!ids.includes(id)) ids.push(id);
    }
  }
  return ids.map((id) => byId.get(id)).filter((w): w is VocabWord => !!w);
}

export type MissionDone = { total: number; correct: number; at: number };

/** Nhiệm vụ đã làm trong ngày (mặc định hôm nay, giờ Nhật) */
export function missionOn(userId: number, day = jstDay(Date.now())): MissionDone | undefined {
  return db().prepare("SELECT total, correct, at FROM daily_missions WHERE user_id = ? AND day = ?").get(userId, day) as MissionDone | undefined;
}

/** Làm xong nhiệm vụ: ghi ngày (làm lại trong ngày thì cập nhật điểm), lưu lịch sử, tính vào chuỗi ngày học */
export function completeMission(userId: number, total: number, correct: number, now = Date.now()) {
  db()
    .prepare(
      `INSERT INTO daily_missions (user_id, day, total, correct, at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, day) DO UPDATE SET total = excluded.total, correct = excluded.correct`,
    )
    .run(userId, jstDay(now), total, correct, now);
  saveQuizResult(userId, "mission", "mission", total, correct, now);
  recordPractice(userId, now);
}
