"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, homeFor, requireUser, startSession } from "@/lib/auth";
import { isKnownWord, recordAnswer } from "@/lib/data";
import { verifyPassword } from "@/lib/password.mjs";
import { getUserForLogin } from "@/lib/users";

// Giới hạn số lần nhập sai theo IP (lưu trong bộ nhớ, đủ cho trang gia đình)
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 10;
const LOCK_MS = 15 * 60 * 1000;

export type LoginState = { error: string; loginId: string } | null;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = (await headers()).get("x-real-ip") ?? "local";
  const now = Date.now();
  const f = failures.get(ip);
  const loginId = String(formData.get("loginId") ?? "").trim();
  if (f && f.count >= MAX_FAILURES && f.until > now) return { error: "Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.", loginId };

  const password = String(formData.get("password") ?? "");
  const user = loginId ? getUserForLogin(loginId) : undefined;
  if (!user || !verifyPassword(password, user.passwordHash)) {
    failures.set(ip, { count: f && f.until > now ? f.count + 1 : 1, until: now + LOCK_MS });
    return { error: "ID hoặc mật khẩu chưa đúng.", loginId };
  }
  failures.delete(ip);
  await startSession(user.id);
  redirect(homeFor(user.role));
}

export async function logout() {
  await endSession();
  redirect("/login");
}

/** Lưu từng câu trả lời ngay khi trả lời (thoát giữa chừng cũng không mất tiến độ) */
export async function saveAnswer(wordId: string, correct: boolean) {
  const { user } = await requireUser(["admin", "learner"]);
  if (typeof wordId !== "string" || !isKnownWord(wordId) || typeof correct !== "boolean") return;
  recordAnswer(user.id, wordId, correct);
}
