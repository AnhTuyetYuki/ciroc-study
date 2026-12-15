import "server-only";
import { db, tx } from "./db";
import { isDue, isMastered, jstDay, nextState, streak, type CardState } from "./srs";
import { getWord, TOPICS, type Topic } from "./words";

export type WordProgress = CardState & { correct: number; wrong: number };

export function getProgress(userId: number): Map<string, WordProgress> {
  const rows = db()
    .prepare(
      "SELECT word_id, box, due_at AS dueAt, correct, wrong FROM progress WHERE user_id = ?",
    )
    .all(userId) as ({ word_id: string } & WordProgress)[];
  return new Map(rows.map(({ word_id, ...p }) => [word_id, p]));
}

export function recordAnswer(userId: number, wordId: string, correct: boolean, now = Date.now()) {
  const d = db();
  tx(() => {
    const prev = d
      .prepare("SELECT box, due_at AS dueAt FROM progress WHERE user_id = ? AND word_id = ?")
      .get(userId, wordId) as CardState | undefined;
    const next = nextState(prev, correct, now);
    d.prepare(
      `INSERT INTO progress (user_id, word_id, box, due_at, correct, wrong, updated_at)
       VALUES (@p, @w, @box, @due, @c, @x, @now)
       ON CONFLICT (user_id, word_id) DO UPDATE SET
         box = @box, due_at = @due, correct = correct + @c, wrong = wrong + @x, updated_at = @now`,
    ).run({ p: userId, w: wordId, box: next.box, due: next.dueAt, c: correct ? 1 : 0, x: correct ? 0 : 1, now });
    d.prepare(
      `INSERT INTO activity (user_id, day, answers) VALUES (?, ?, 1)
       ON CONFLICT (user_id, day) DO UPDATE SET answers = answers + 1`,
    ).run(userId, jstDay(now));
  });
}

export type TopicStats = { topic: Topic; seen: number; mastered: number; due: number };

export function getStats(userId: number, now = Date.now()) {
  const progress = getProgress(userId);
  const topics: TopicStats[] = TOPICS.map((topic) => {
    let seen = 0, mastered = 0, due = 0;
    for (const w of topic.words) {
      const p = progress.get(w.id);
      if (p) seen++;
      if (isMastered(p)) mastered++;
      if (isDue(p, now)) due++;
    }
    return { topic, seen, mastered, due };
  });
  const days = (
    db().prepare("SELECT day FROM activity WHERE user_id = ?").all(userId) as { day: string }[]
  ).map((r) => r.day);
  const today =
    (
      db()
        .prepare("SELECT answers FROM activity WHERE user_id = ? AND day = ?")
        .get(userId, jstDay(now)) as { answers: number } | undefined
    )?.answers ?? 0;
  return {
    topics,
    totalMastered: topics.reduce((s, t) => s + t.mastered, 0),
    totalDue: topics.reduce((s, t) => s + t.due, 0),
    streak: streak(days, now),
    today,
  };
}

/**
 * Chọn từ cho một buổi học: từ đến hạn ôn trước, rồi từ mới, rồi từ có hộp thấp nhất.
 * topic = undefined: ôn tập tổng hợp (chỉ các từ đến hạn của mọi chủ đề).
 */
export function pickSession(
  userId: number,
  topic: Topic | undefined,
  size: number,
  now = Date.now(),
): string[] {
  const progress = getProgress(userId);
  const pool = topic ? topic.words : TOPICS.flatMap((t) => t.words);
  const due = pool
    .filter((w) => isDue(progress.get(w.id), now))
    .sort((a, b) => progress.get(a.id)!.box - progress.get(b.id)!.box);
  if (!topic) return shuffle(due.slice(0, size).map((w) => w.id));
  const fresh = pool.filter((w) => !progress.has(w.id));
  const rest = pool
    .filter((w) => progress.has(w.id) && !isDue(progress.get(w.id), now))
    .sort((a, b) => progress.get(a.id)!.box - progress.get(b.id)!.box);
  return shuffle([...due, ...fresh, ...rest].slice(0, size).map((w) => w.id));
}

export function isKnownWord(id: string): boolean {
  return getWord(id) !== undefined;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
