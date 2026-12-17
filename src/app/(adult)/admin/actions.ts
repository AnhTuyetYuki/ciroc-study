"use server";

import { redirect } from "next/navigation";
import { enterKidMode, requireUser } from "@/lib/auth";
import { LOGIN_ID_PATTERN, MIN_PASSWORD_LENGTH } from "@/lib/password.mjs";
import type { Explain } from "@/content/vocab";
import { AVATARS, countAdmins, createUser, deleteUser, getUser, loginIdTaken, ROLES, saveExplain, setPassword, updateUser, type Role } from "@/lib/users";

export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | null;

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

function readFields(f: FormData) {
  return {
    loginId: String(f.get("loginId") ?? "").trim(),
    name: String(f.get("name") ?? "").trim(),
    avatar: String(f.get("avatar") ?? ""),
    role: String(f.get("role") ?? "") as Role,
    explain: (["vi", "ja"].includes(String(f.get("explain"))) ? String(f.get("explain")) : "both") as Explain,
  };
}

function check(u: ReturnType<typeof readFields>, exceptId?: number): string | undefined {
  if (!LOGIN_ID_PATTERN.test(u.loginId)) return "ID gồm 3–32 ký tự: chữ không dấu, số, dấu . _ -";
  if (loginIdTaken(u.loginId, exceptId)) return "ID này đã có người dùng.";
  if (!u.name || u.name.length > 20) return "Tên cần từ 1 đến 20 ký tự.";
  if (!AVATARS.includes(u.avatar)) return "Hãy chọn hình đại diện.";
  if (!ROLES.includes(u.role)) return "Hãy chọn vai trò.";
}

export async function addUser(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const u = readFields(f);
  const password = String(f.get("password") ?? "");
  const err = check(u) ?? (password.length < MIN_PASSWORD_LENGTH ? `Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.` : undefined);
  if (err) return { error: err, values: u };
  saveExplain(createUser({ ...u, password }), u.explain);
  redirect("/admin");
}

export async function editUser(_p: FormState, f: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = Number(f.get("id"));
  const target = getUser(id);
  if (!target) return { error: "Không tìm thấy tài khoản." };
  const u = readFields(f);
  const err = check(u, id);
  if (err) return { error: err, values: u };
  if (target.role === "admin" && u.role !== "admin" && (id === me.id || countAdmins() <= 1)) {
    return { error: "Không thể bỏ quyền quản lý của chính mình hoặc của người quản lý cuối cùng.", values: u };
  }
  updateUser(id, u);
  saveExplain(id, u.explain);
  const password = String(f.get("password") ?? "");
  if (password) {
    if (password.length < MIN_PASSWORD_LENGTH) return { error: `Đã lưu thông tin, nhưng mật khẩu mới cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.` };
    setPassword(id, password);
  }
  return { ok: "Đã lưu." };
}

export async function removeUser(f: FormData) {
  const me = await requireAdmin();
  const id = Number(f.get("id"));
  const target = getUser(id);
  if (target && id !== me.id && !(target.role === "admin" && countAdmins() <= 1)) deleteUser(id);
  redirect("/admin");
}

/** Mở khu bé trên máy này: phiên của bố mẹ chuyển sang tài khoản bé (thoát ra cần khóa bố mẹ) */
export async function openKidMode(f: FormData) {
  const me = await requireAdmin();
  const kid = getUser(Number(f.get("id")));
  if (!kid || kid.role !== "kid") redirect("/admin");
  await enterKidMode(me.id, kid.id);
  redirect("/kids/start");
}
