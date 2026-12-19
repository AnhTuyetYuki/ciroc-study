"use server";

import { redirect } from "next/navigation";
import { enterKidMode, requireUser } from "@/lib/auth";
import { LOGIN_ID_PATTERN, MIN_PASSWORD_LENGTH } from "@/lib/password.mjs";
import type { Explain } from "@/content/vocab";
import { AVATARS, countAdmins, createUser, deleteUser, getUser, loginIdTaken, ROLES, saveExplain, saveUi, setPassword, updateUser, type Role } from "@/lib/users";
import { getT, rememberUi } from "@/lib/i18n-server";
import { parseUi, type T } from "@/lib/i18n";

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
    ui: parseUi(String(f.get("ui") ?? "")),
  };
}

function check(t: T, u: ReturnType<typeof readFields>, exceptId?: number): string | undefined {
  if (!LOGIN_ID_PATTERN.test(u.loginId)) return t("ID gồm 3–32 ký tự: chữ không dấu, số, dấu . _ -", "ID は3〜32文字：半角英字・数字・. _ -", "ID: 3–32 characters: plain letters, digits, . _ -");
  if (loginIdTaken(u.loginId, exceptId)) return t("ID này đã có người dùng.", "この ID はすでに使われています。", "This ID is already taken.");
  if (!u.name || u.name.length > 20) return t("Tên cần từ 1 đến 20 ký tự.", "名前は1〜20文字にしてください。", "The name must be 1–20 characters.");
  if (!AVATARS.includes(u.avatar)) return t("Hãy chọn hình đại diện.", "アイコンを選んでください。", "Choose an avatar.");
  if (!ROLES.includes(u.role)) return t("Hãy chọn vai trò.", "役割を選んでください。", "Choose a role.");
}

function pwMsg(t: T) {
  return t(`Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`, `パスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください。`, `The password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
}

export async function addUser(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const t = await getT();
  const u = readFields(f);
  const password = String(f.get("password") ?? "");
  const err = check(t, u) ?? (password.length < MIN_PASSWORD_LENGTH ? pwMsg(t) : undefined);
  if (err) return { error: err, values: u };
  const id = createUser({ ...u, password });
  saveExplain(id, u.explain);
  saveUi(id, u.ui);
  redirect("/admin");
}

export async function editUser(_p: FormState, f: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const t = await getT();
  const id = Number(f.get("id"));
  const target = getUser(id);
  if (!target) return { error: t("Không tìm thấy tài khoản.", "アカウントが見つかりません。", "Account not found.") };
  const u = readFields(f);
  const err = check(t, u, id);
  if (err) return { error: err, values: u };
  if (target.role === "admin" && u.role !== "admin" && (id === me.id || countAdmins() <= 1)) {
    return { error: t("Không thể bỏ quyền quản lý của chính mình hoặc của người quản lý cuối cùng.", "自分自身や最後の管理者の管理者権限は外せません。", "You can’t remove admin rights from yourself or from the last admin."), values: u };
  }
  updateUser(id, u);
  saveExplain(id, u.explain);
  saveUi(id, u.ui);
  if (id === me.id) await rememberUi(u.ui);
  const password = String(f.get("password") ?? "");
  if (password) {
    if (password.length < MIN_PASSWORD_LENGTH) return { error: `${t("Đã lưu thông tin, nhưng", "情報は保存しましたが、", "Details saved, but")} ${pwMsg(t)}` };
    setPassword(id, password);
  }
  return { ok: t("Đã lưu.", "保存しました。", "Saved.") };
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
