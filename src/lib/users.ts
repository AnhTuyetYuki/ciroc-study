import "server-only";
import { db } from "./db";
import type { Explain } from "@/content/vocab";
import { parseUi, type UiLang } from "./i18n";
import { parseAccent, type Accent } from "@/content/accent";
import { DEFAULT_KID_SETTINGS, parseKidSettings, type KidSettings } from "./kid-settings";
import { hashPassword } from "./password.mjs";

export type Role = "admin" | "learner" | "kid";
export const ROLES: Role[] = ["admin", "learner", "kid"];
export { ROLE_LABEL } from "./i18n";

export const AVATARS = ["🐻", "🐰", "🦊", "🐼", "🐯", "🐸", "🦄", "🐧", "🐨", "🦁", "🐙", "🦖", "🐣", "🐳", "🦋", "🌸"];

export type User = {
  id: number;
  loginId: string;
  name: string;
  avatar: string;
  role: Role;
  kid: KidSettings;
  /** ngôn ngữ giải thích ở khu người lớn */
  explain: Explain;
  ui: UiLang;
  /** giọng Anh-Anh / Anh-Mỹ ở khu người lớn */
  accent: Accent;
  /** cấp độ hiện tại (id cấp độ từ vựng) cho nhiệm vụ mỗi ngày; "" = chưa chọn */
  level: string;
};

type Row = { id: number; login_id: string; name: string; avatar: string; role: Role; settings: string };

function toUser(r: Row): User {
  return { id: r.id, loginId: r.login_id, name: r.name, avatar: r.avatar, role: r.role, kid: parseKidSettings(r.settings), explain: parseExplain(r.settings), accent: readAccent(r.settings), ui: readUi(r.settings), level: readLevel(r.settings) };
}

const COLS = "id, login_id, name, avatar, role, settings";

export function getUser(id: number): User | undefined {
  const r = db().prepare(`SELECT ${COLS} FROM users WHERE id = ?`).get(id) as Row | undefined;
  return r && toUser(r);
}

export function getUserForLogin(loginId: string): (User & { passwordHash: string }) | undefined {
  const r = db().prepare(`SELECT ${COLS}, password_hash FROM users WHERE login_id = ?`).get(loginId) as
    | (Row & { password_hash: string })
    | undefined;
  return r && { ...toUser(r), passwordHash: r.password_hash };
}

export function listUsers(): User[] {
  return (db().prepare(`SELECT ${COLS} FROM users ORDER BY role = 'kid', id`).all() as Row[]).map(toUser);
}

export function countUsers(): number {
  return (db().prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
}

export function countAdmins(): number {
  return (db().prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get() as { n: number }).n;
}

export function loginIdTaken(loginId: string, exceptId?: number): boolean {
  return !!db().prepare("SELECT 1 FROM users WHERE login_id = ? AND id != ?").get(loginId, exceptId ?? -1);
}

export function createUser(u: { loginId: string; name: string; avatar: string; role: Role; password: string }): number {
  const r = db()
    .prepare(
      "INSERT INTO users (login_id, name, avatar, role, password_hash, settings, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(u.loginId, u.name, u.avatar, u.role, hashPassword(u.password), JSON.stringify({ kid: DEFAULT_KID_SETTINGS }), Date.now());
  return Number(r.lastInsertRowid);
}

export function updateUser(id: number, u: { loginId: string; name: string; avatar: string; role: Role }) {
  db().prepare("UPDATE users SET login_id = ?, name = ?, avatar = ?, role = ? WHERE id = ?").run(u.loginId, u.name, u.avatar, u.role, id);
}

export function setPassword(id: number, password: string) {
  db().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), id);
  // Đổi mật khẩu: đăng xuất các thiết bị khác của tài khoản này
  db().prepare("DELETE FROM sessions WHERE user_id = ? AND parent_user_id IS NULL").run(id);
}

export function deleteUser(id: number) {
  db().prepare("DELETE FROM users WHERE id = ?").run(id);
}

function saveSetting(id: number, key: string, value: unknown) {
  const r = db().prepare("SELECT settings FROM users WHERE id = ?").get(id) as { settings: string } | undefined;
  if (!r) return;
  let obj: Record<string, unknown> = {};
  try {
    obj = JSON.parse(r.settings);
  } catch {}
  obj[key] = value;
  db().prepare("UPDATE users SET settings = ? WHERE id = ?").run(JSON.stringify(obj), id);
}

export function saveKidSettings(id: number, kid: KidSettings) {
  saveSetting(id, "kid", kid);
}

export function parseExplain(raw: string): Explain {
  try {
    const v = JSON.parse(raw)?.explain;
    return v === "vi" || v === "ja" ? v : "both";
  } catch {
    return "both";
  }
}

export function saveExplain(id: number, explain: Explain) {
  saveSetting(id, "explain", explain);
}

function readAccent(raw: string): Accent {
  try {
    return parseAccent(JSON.parse(raw)?.accent);
  } catch {
    return "both";
  }
}

export function saveAccent(id: number, accent: Accent) {
  saveSetting(id, "accent", accent);
}

function readUi(raw: string): UiLang {
  try {
    return parseUi(JSON.parse(raw)?.ui);
  } catch {
    return "ja";
  }
}

/** Tài khoản đã chọn ngôn ngữ trang chưa (chưa thì lần đăng nhập đầu lấy theo trang đăng nhập) */
export function hasSavedUi(id: number): boolean {
  const r = db().prepare("SELECT settings FROM users WHERE id = ?").get(id) as { settings: string } | undefined;
  try {
    return !!JSON.parse(r?.settings ?? "{}")?.ui;
  } catch {
    return false;
  }
}

export function saveUi(id: number, ui: UiLang) {
  saveSetting(id, "ui", ui);
}

function readLevel(raw: string): string {
  try {
    const v = JSON.parse(raw)?.level;
    return typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) ? v : "";
  } catch {
    return "";
  }
}

export function saveLevel(id: number, level: string) {
  saveSetting(id, "level", level);
}
