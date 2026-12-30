import "server-only";
import { db } from "./db";
import { getStats, testStats } from "./data";
import { listKidCategories } from "./kid-content";
import { listGrammar, listReadings, listDialogues } from "./lessons";
import { jstDay } from "./srs";

const DAY = 86_400_000;

/** n ngày gần nhất theo giờ Nhật, cũ nhất trước, hôm nay cuối */
export function lastDays(n = 7, now = Date.now()): string[] {
  return Array.from({ length: n }, (_, i) => jstDay(now - (n - 1 - i) * DAY));
}

export type AdultSummary = {
  streak: number;
  mastered: number;
  today: number;
  lessons: { grammar: [number, number]; reading: [number, number]; listening: [number, number] };
  tests: { levelId: string; best: number; times: number }[];
  /** theo ngày: "mission" (đã làm nhiệm vụ), "active" (có học), "" (không học) */
  days: Record<string, "mission" | "active" | "">;
};

export function adultSummary(userId: number, days: string[]): AdultSummary {
  const s = getStats(userId);
  const done = new Map(
    (db().prepare("SELECT kind, COUNT(DISTINCT scope) AS n FROM quiz_results WHERE user_id = ? AND kind IN ('grammar', 'reading', 'listening') GROUP BY kind").all(userId) as {
      kind: string;
      n: number;
    }[]).map((r) => [r.kind, r.n]),
  );
  const first = days[0];
  const missions = new Set((db().prepare("SELECT day FROM daily_missions WHERE user_id = ? AND day >= ?").all(userId, first) as { day: string }[]).map((r) => r.day));
  const active = new Set(
    (db().prepare("SELECT day FROM activity WHERE user_id = ? AND day >= ? AND answers > 0").all(userId, first) as { day: string }[]).map((r) => r.day),
  );
  return {
    streak: s.streak,
    mastered: s.totalMastered,
    today: s.today,
    lessons: {
      grammar: [done.get("grammar") ?? 0, listGrammar().length],
      reading: [done.get("reading") ?? 0, listReadings().length],
      listening: [done.get("listening") ?? 0, listDialogues().length],
    },
    tests: [...testStats(userId)].map(([levelId, t]) => ({ levelId, best: t.best, times: t.times })),
    days: Object.fromEntries(days.map((d) => [d, missions.has(d) ? "mission" : active.has(d) ? "active" : ""])),
  };
}

export type KidSummary = {
  stickers: number;
  totalObjects: number;
  categories: number;
  totalCategories: number;
  weekMinutes: number;
  /** theo ngày: số phút chơi và số nhãn dán mới */
  days: Record<string, { minutes: number; stickers: number }>;
};

export function kidSummary(userId: number, days: string[]): KidSummary {
  const cats = listKidCategories();
  const catOf = new Map(cats.flatMap((c) => c.objects.map((o) => [o.id, c.id])));
  const stickers = db().prepare("SELECT object_id, earned_at FROM kid_stickers WHERE user_id = ?").all(userId) as { object_id: string; earned_at: number }[];
  const played = new Set((db().prepare("SELECT DISTINCT category_id FROM kid_levels WHERE user_id = ?").all(userId) as { category_id: string }[]).map((r) => r.category_id));
  for (const s of stickers) {
    const c = catOf.get(s.object_id);
    if (c) played.add(c);
  }
  const minutes = new Map(
    (db().prepare("SELECT day, minutes FROM kid_time WHERE user_id = ? AND day >= ?").all(userId, days[0]) as { day: string; minutes: number }[]).map((r) => [r.day, r.minutes]),
  );
  const perDay: KidSummary["days"] = Object.fromEntries(days.map((d) => [d, { minutes: minutes.get(d) ?? 0, stickers: 0 }]));
  for (const s of stickers) {
    const d = jstDay(s.earned_at);
    if (perDay[d]) perDay[d].stickers++;
  }
  return {
    stickers: stickers.filter((s) => catOf.has(s.object_id)).length,
    totalObjects: catOf.size,
    categories: [...played].filter((c) => cats.some((x) => x.id === c)).length,
    totalCategories: cats.length,
    weekMinutes: days.reduce((n, d) => n + perDay[d].minutes, 0),
    days: perDay,
  };
}

/** Khu bé báo mỗi phút một lần khi màn hình đang mở */
export function addKidMinute(userId: number, now = Date.now()) {
  db()
    .prepare(
      `INSERT INTO kid_time (user_id, day, minutes) VALUES (?, ?, 1)
       ON CONFLICT (user_id, day) DO UPDATE SET minutes = MIN(minutes + 1, 1440)`,
    )
    .run(userId, jstDay(now));
}
