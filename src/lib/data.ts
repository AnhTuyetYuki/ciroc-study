import "server-only";
import type { VocabLevel, VocabTopic, VocabWord } from "@/content/vocab";
import { db, tx } from "./db";
import { isDue, isMastered, jstDay, nextState, streak, type CardState } from "./srs";
import { allWords, isKnownWord as wordExists, listLevels } from "./vocab";

export type WordProgress = CardState & { correct: number; wrong: number };

export function getProgress(userId: number): Map<string, WordProgress> {
  const rows = db()
    .prepare("SELECT word_id, box, due_at AS dueAt, correct, wrong FROM progress WHERE user_id = ?")
    .all(userId) as ({ word_id: string } & WordProgress)[];
  return new Map(rows.map(({ word_id, ...p }) => [word_id, p]));
}

export function recordAnswer(userId: number, wordId: string, correct: boolean, now = Date.now()) {
  const d = db();
  tx(() => {
    const prev = d.prepare("SELECT box, due_at AS dueAt FROM progress WHERE user_id = ? AND word_id = ?").get(userId, wordId) as CardState | undefined;
    const next = nextState(prev, correct, now);
    d.prepare(
      `INSERT INTO progress (user_id, word_id, box, due_at, correct, wrong, updated_at)
       VALUES (@p, @w, @box, @due, @c, @x, @now)
       ON CONFLICT (user_id, word_id) DO UPDATE SET
         box = @box, due_at = @due, correct = correct + @c, wrong = wrong + @x, updated_at = @now`,
    ).run({ p: userId, w: wordId, box: next.box, due: next.dueAt, c: correct ? 1 : 0, x: correct ? 0 : 1, now });
    countActivity(userId, now);
  });
}

function countActivity(userId: number, now: number) {
  db()
    .prepare(
      `INSERT INTO activity (user_id, day, answers) VALUES (?, ?, 1)
       ON CONFLICT (user_id, day) DO UPDATE SET answers = answers + 1`,
    )
    .run(userId, jstDay(now));
}

export type TopicStats = { topic: VocabTopic; seen: number; mastered: number; due: number };
export type LevelStats = { level: VocabLevel; total: number; seen: number; mastered: number; due: number; topics: TopicStats[] };

export function getStats(userId: number, now = Date.now()) {
  const progress = getProgress(userId);
  const levels: LevelStats[] = listLevels().map((level) => {
    const topics = level.topics.map((topic) => {
      let seen = 0,
        mastered = 0,
        due = 0;
      for (const w of topic.words) {
        const p = progress.get(w.id);
        if (p) seen++;
        if (isMastered(p)) mastered++;
        if (isDue(p, now)) due++;
      }
      return { topic, seen, mastered, due };
    });
    const sum = (k: "seen" | "mastered" | "due") => topics.reduce((s, t) => s + t[k], 0);
    return { level, total: topics.reduce((s, t) => s + t.topic.words.length, 0), seen: sum("seen"), mastered: sum("mastered"), due: sum("due"), topics };
  });
  const days = (db().prepare("SELECT day FROM activity WHERE user_id = ?").all(userId) as { day: string }[]).map((r) => r.day);
  const today =
    (db().prepare("SELECT answers FROM activity WHERE user_id = ? AND day = ?").get(userId, jstDay(now)) as { answers: number } | undefined)?.answers ?? 0;
  let correct = 0,
    wrong = 0;
  for (const p of progress.values()) {
    correct += p.correct;
    wrong += p.wrong;
  }
  return {
    levels,
    totalMastered: levels.reduce((s, l) => s + l.mastered, 0),
    totalDue: levels.reduce((s, l) => s + l.due, 0),
    streak: streak(days, now),
    today,
    accuracy: correct + wrong ? correct / (correct + wrong) : null,
    answers: correct + wrong,
  };
}

/** Từ hay sai: sai nhiều và chưa thuộc */
export function hardWords(userId: number, limit = 15): { word: VocabWord; correct: number; wrong: number }[] {
  const byId = new Map(allWords().map((x) => [x.word.id, x.word]));
  const rows = db()
    .prepare("SELECT word_id, correct, wrong FROM progress WHERE user_id = ? AND wrong > 0 ORDER BY (wrong - correct * 0.5) DESC, wrong DESC LIMIT ?")
    .all(userId, limit * 2) as { word_id: string; correct: number; wrong: number }[];
  return rows
    .filter((r) => byId.has(r.word_id))
    .slice(0, limit)
    .map((r) => ({ word: byId.get(r.word_id)!, correct: r.correct, wrong: r.wrong }));
}

/**
 * Chọn từ cho một buổi học: từ đến hạn ôn trước, rồi từ mới, rồi từ có hộp thấp nhất.
 * pool = undefined: ôn tập tổng hợp (chỉ các từ đến hạn của mọi chủ đề).
 */
export function pickSession(userId: number, pool: VocabWord[] | undefined, size: number, now = Date.now()): string[] {
  const progress = getProgress(userId);
  const words = pool ?? allWords().map((x) => x.word);
  const due = words.filter((w) => isDue(progress.get(w.id), now)).sort((a, b) => progress.get(a.id)!.box - progress.get(b.id)!.box);
  if (!pool) return shuffle(due.slice(0, size).map((w) => w.id));
  const fresh = words.filter((w) => !progress.has(w.id));
  const rest = words
    .filter((w) => progress.has(w.id) && !isDue(progress.get(w.id), now))
    .sort((a, b) => progress.get(a.id)!.box - progress.get(b.id)!.box);
  return shuffle([...due, ...fresh, ...rest].slice(0, size).map((w) => w.id));
}

export function isKnownWord(id: string): boolean {
  return wordExists(id);
}

// ── Kết quả bài làm ──────────────────────────────────────────────────────────

export type QuizKind = "quiz" | "review" | "cards" | "pairs" | "grammar" | "reading" | "listening" | "test" | "mission";
export const QUIZ_KINDS: QuizKind[] = ["quiz", "review", "cards", "pairs", "grammar", "reading", "listening", "test", "mission"];

export function saveQuizResult(userId: number, kind: QuizKind, scope: string, total: number, correct: number, now = Date.now()) {
  db().prepare("INSERT INTO quiz_results (user_id, kind, scope, total, correct, at) VALUES (?, ?, ?, ?, ?, ?)").run(userId, kind, scope, total, correct, now);
}

/** Câu luyện cặp từ (không thuộc ôn tập ngắt quãng) vẫn tính vào số câu hôm nay */
export function recordPractice(userId: number, now = Date.now()) {
  countActivity(userId, now);
}

/** Điểm cao nhất và số lần làm của từng bài (scope = "grammar:<id>" / "reading:<id>") */
export function bestScores(userId: number, kind: QuizKind): Map<string, { best: number; total: number; times: number }> {
  const rows = db()
    .prepare(
      `SELECT scope, MAX(CAST(correct AS REAL) / total) AS ratio, COUNT(*) AS times,
              (SELECT total FROM quiz_results q2 WHERE q2.user_id = q.user_id AND q2.kind = q.kind AND q2.scope = q.scope ORDER BY at DESC LIMIT 1) AS total
       FROM quiz_results q WHERE user_id = ? AND kind = ? GROUP BY scope`,
    )
    .all(userId, kind) as { scope: string; ratio: number; times: number; total: number }[];
  return new Map(rows.map((r) => [r.scope, { best: Math.round(r.ratio * r.total), total: r.total, times: r.times }]));
}

/** Kiểm tra tổng hợp theo cấp độ (scope "test:<cấp độ>"): số lần làm, điểm cao nhất (tỷ lệ), lần gần nhất */
export function testStats(userId: number): Map<string, { times: number; best: number; last: number; lastRatio: number }> {
  const rows = db()
    .prepare(
      `SELECT scope, COUNT(*) AS times, MAX(CAST(correct AS REAL) / total) AS best, MAX(at) AS last,
              (SELECT CAST(correct AS REAL) / total FROM quiz_results q2 WHERE q2.user_id = q.user_id AND q2.kind = 'test' AND q2.scope = q.scope ORDER BY at DESC LIMIT 1) AS lastRatio
       FROM quiz_results q WHERE user_id = ? AND kind = 'test' GROUP BY scope`,
    )
    .all(userId) as { scope: string; times: number; best: number; last: number; lastRatio: number }[];
  return new Map(rows.map((r) => [r.scope.replace(/^test:/, ""), { times: r.times, best: r.best, last: r.last, lastRatio: r.lastRatio }]));
}

/** Thêm một từ vào ôn tập (gặp trong bài đọc): chưa học thì đưa vào hàng đợi ôn ngay */
export function addToReview(userId: number, wordId: string, now = Date.now()) {
  db()
    .prepare("INSERT OR IGNORE INTO progress (user_id, word_id, box, due_at, correct, wrong, updated_at) VALUES (?, ?, 0, ?, 0, 0, ?)")
    .run(userId, wordId, now, now);
}

export type QuizResult = { kind: QuizKind; scope: string; total: number; correct: number; at: number };

export function quizHistory(userId: number, limit = 20): QuizResult[] {
  return db().prepare("SELECT kind, scope, total, correct, at FROM quiz_results WHERE user_id = ? ORDER BY at DESC LIMIT ?").all(userId, limit) as QuizResult[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
