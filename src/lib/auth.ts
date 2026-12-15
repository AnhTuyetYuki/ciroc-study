import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { getUser, type Role, type User } from "./users";

/**
 * Phiên đăng nhập lưu trong DB (cookie chỉ chứa mã ngẫu nhiên; DB lưu bản băm của mã).
 * "Chế độ bé": phiên của bố mẹ tạm chuyển sang tài khoản bé (parent_user_id = bố mẹ),
 * thoát ra thì quay về tài khoản bố mẹ.
 */
export const SESSION_COOKIE = "study_session";
const SESSION_DAYS = 180;

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_DAYS * 864e5;
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(hashToken(token), userId, expires);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Chỉ gửi qua HTTPS khi trang đang chạy bằng HTTPS (server thật sau Caddy).
    // Chạy thử bằng http://localhost hoặc IP trong mạng nhà thì vẫn đăng nhập được.
    secure: (await headers()).get("x-forwarded-proto") === "https",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

async function tokenHash(): Promise<string | undefined> {
  const t = (await cookies()).get(SESSION_COOKIE)?.value;
  return t ? hashToken(t) : undefined;
}

export type Session = { user: User; parent?: User };

export const getSession = cache(async (): Promise<Session | null> => {
  const h = await tokenHash();
  if (!h) return null;
  const s = db()
    .prepare("SELECT user_id, parent_user_id FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .get(h, Date.now()) as { user_id: number; parent_user_id: number | null } | undefined;
  if (!s) return null;
  const user = getUser(s.user_id);
  if (!user) return null;
  const parent = s.parent_user_id ? getUser(s.parent_user_id) : undefined;
  return { user, parent };
});

export async function endSession() {
  const h = await tokenHash();
  if (h) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(h);
  (await cookies()).delete(SESSION_COOKIE);
}

/** Chuyển phiên hiện tại sang tài khoản bé (bố mẹ vẫn được ghi nhớ để thoát ra) */
export async function enterKidMode(parentId: number, kidId: number) {
  const h = await tokenHash();
  if (h) db().prepare("UPDATE sessions SET user_id = ?, parent_user_id = ? WHERE token_hash = ?").run(kidId, parentId, h);
}

export async function exitKidMode(): Promise<boolean> {
  const h = await tokenHash();
  if (!h) return false;
  const r = db()
    .prepare("UPDATE sessions SET user_id = parent_user_id, parent_user_id = NULL WHERE token_hash = ? AND parent_user_id IS NOT NULL")
    .run(h);
  return r.changes > 0;
}

/** Trang chủ theo vai trò */
export function homeFor(role: Role): string {
  return role === "kid" ? "/kids/start" : "/home";
}

/** Bắt buộc đăng nhập; roles = các vai trò được vào (bỏ trống = mọi vai trò) */
export async function requireUser(roles?: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (roles && !roles.includes(s.user.role)) redirect(homeFor(s.user.role));
  return s;
}
