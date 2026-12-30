import "server-only";
import { db } from "./db";

export type KidGame = "find" | "match";
export const KID_GAMES: KidGame[] = ["find", "match"];

/** Số hình (trò tìm) / số cặp (lật thẻ) theo cấp độ. Bé 3 tuổi bắt đầu từ cấp 0. */
export const FIND_SIZES = [2, 3, 4, 6] as const;
export const MATCH_PAIRS = [2, 3, 4, 6] as const;
export const MAX_LEVEL = 3;

export function getLevel(userId: number, game: KidGame, categoryId: string): number {
  const r = db().prepare("SELECT level FROM kid_levels WHERE user_id = ? AND game = ? AND category_id = ?").get(userId, game, categoryId) as
    | { level: number }
    | undefined;
  return r?.level ?? 0;
}

export function setLevel(userId: number, game: KidGame, categoryId: string, level: number) {
  const l = Math.max(0, Math.min(MAX_LEVEL, Math.round(level)));
  db()
    .prepare(
      `INSERT INTO kid_levels (user_id, game, category_id, level) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, game, category_id) DO UPDATE SET level = excluded.level`,
    )
    .run(userId, game, categoryId, l);
}

/** Thêm nhãn dán (bé tìm đúng ngay lần đầu). Trả về true nếu là nhãn dán mới. */
export function addSticker(userId: number, objectId: string): boolean {
  const r = db().prepare("INSERT OR IGNORE INTO kid_stickers (user_id, object_id, earned_at) VALUES (?, ?, ?)").run(userId, objectId, Date.now());
  return r.changes > 0;
}

export function listStickers(userId: number): string[] {
  return (db().prepare("SELECT object_id FROM kid_stickers WHERE user_id = ? ORDER BY earned_at").all(userId) as { object_id: string }[]).map(
    (r) => r.object_id,
  );
}

export function stickerCounts(): Map<number, number> {
  const rows = db().prepare("SELECT user_id, COUNT(*) AS n FROM kid_stickers GROUP BY user_id").all() as { user_id: number; n: number }[];
  return new Map(rows.map((r) => [r.user_id, r.n]));
}

/** Giỏ chung của cả nhà (trò "Học cùng con"): tổng số hình cả nhà đã tìm được */
export function familyBasket(): number {
  const r = db().prepare("SELECT value FROM app_meta WHERE key = 'family_basket'").get() as { value: string } | undefined;
  return Number(r?.value) || 0;
}

export function addFamilyBasket(n: number): number {
  const total = familyBasket() + n;
  db()
    .prepare("INSERT INTO app_meta (key, value) VALUES ('family_basket', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value")
    .run(String(total));
  return total;
}
