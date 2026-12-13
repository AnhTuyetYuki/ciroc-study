import "server-only";
import { db } from "./db";
import { isDue, isMastered, jstDay, nextState, streak, type CardState } from "./srs";
import { getWord, TOPICS, type Topic } from "./words";

export type Profile = { id: number; name: string; avatar: string };
export type WordProgress = CardState & { correct: number; wrong: number };

export const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐯", "🐸", "🦄", "🐧", "🐨", "🦁", "🐙", "🦖"];

export function listProfiles(): Profile[] {
  return db().prepare("SELECT id, name, avatar FROM profiles ORDER BY id").all() as Profile[];
}

export function getProfile(id: number): Profile | undefined {
  return db().prepare("SELECT id, name, avatar FROM profiles WHERE id = ?").get(id) as
    | Profile
    | undefined;
}

export function createProfile(name: string, avatar: string): number {
  const r = db()
    .prepare("INSERT INTO profiles (name, avatar, created_at) VALUES (?, ?, ?)")
    .run(name, avatar, Date.now());
  return Number(r.lastInsertRowid);
}

export function deleteProfile(id: number): void {
  db().prepare("DELETE FROM profiles WHERE id = ?").run(id);
}

export function getProgress(profileId: number): Map<string, WordProgress> {
  const rows = db()
    .prepare(
      "SELECT word_id, box, due_at AS dueAt, correct, wrong FROM progress WHERE profile_id = ?",
    )
    .all(profileId) as ({ word_id: string } & WordProgress)[];
  return new Map(rows.map(({ word_id, ...p }) => [word_id, p]));
}

export function recordAnswer(profileId: number, wordId: string, correct: boolean, now = Date.now()) {
  const d = db();
  d.transaction(() => {
    const prev = d
      .prepare("SELECT box, due_at AS dueAt FROM progress WHERE profile_id = ? AND word_id = ?")
      .get(profileId, wordId) as CardState | undefined;
    const next = nextState(prev, correct, now);
    d.prepare(
      `INSERT INTO progress (profile_id, word_id, box, due_at, correct, wrong, updated_at)
       VALUES (@p, @w, @box, @due, @c, @x, @now)
       ON CONFLICT (profile_id, word_id) DO UPDATE SET
         box = @box, due_at = @due, correct = correct + @c, wrong = wrong + @x, updated_at = @now`,
    ).run({ p: profileId, w: wordId, box: next.box, due: next.dueAt, c: correct ? 1 : 0, x: correct ? 0 : 1, now });
    d.prepare(
      `INSERT INTO activity (profile_id, day, answers) VALUES (?, ?, 1)
       ON CONFLICT (profile_id, day) DO UPDATE SET answers = answers + 1`,
    ).run(profileId, jstDay(now));
  })();
}

export type TopicStats = { topic: Topic; seen: number; mastered: number; due: number };

export function getStats(profileId: number, now = Date.now()) {
  const progress = getProgress(profileId);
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
    db().prepare("SELECT day FROM activity WHERE profile_id = ?").all(profileId) as { day: string }[]
  ).map((r) => r.day);
  const today =
    (
      db()
        .prepare("SELECT answers FROM activity WHERE profile_id = ? AND day = ?")
        .get(profileId, jstDay(now)) as { answers: number } | undefined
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
  profileId: number,
  topic: Topic | undefined,
  size: number,
  now = Date.now(),
): string[] {
  const progress = getProgress(profileId);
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
