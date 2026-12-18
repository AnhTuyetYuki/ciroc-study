"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, homeFor, requireUser, startSession } from "@/lib/auth";
import { EXPLAIN_OPTIONS, type Explain } from "@/content/vocab";
import { addToReview, isKnownWord, QUIZ_KINDS, recordAnswer, recordPractice, saveQuizResult, type QuizKind } from "@/lib/data";
import { verifyPassword } from "@/lib/password.mjs";
import { getUserForLogin, saveAccent, saveExplain } from "@/lib/users";
import { ACCENT_OPTIONS, type Accent } from "@/content/accent";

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

/** Kết quả một lượt học (thẻ học, trắc nghiệm, ôn tập, cặp từ) */
export async function saveResult(kind: QuizKind, scope: string, total: number, correct: number) {
  const { user } = await requireUser(["admin", "learner"]);
  if (!QUIZ_KINDS.includes(kind) || typeof scope !== "string" || scope.length > 100) return;
  if (!Number.isInteger(total) || !Number.isInteger(correct) || total < 1 || total > 500 || correct < 0 || correct > total) return;
  saveQuizResult(user.id, kind, scope, total, correct);
}

/** Thêm từ gặp trong bài đọc vào ôn tập */
export async function saveToReview(wordId: string) {
  const { user } = await requireUser(["admin", "learner"]);
  if (typeof wordId !== "string" || !isKnownWord(wordId)) return;
  addToReview(user.id, wordId);
}

/** Một câu luyện cặp từ (tính vào số câu hôm nay) */
export async function savePractice() {
  const { user } = await requireUser(["admin", "learner"]);
  recordPractice(user.id);
}

export async function saveMyAccent(v: Accent) {
  const { user } = await requireUser(["admin", "learner"]);
  if (!ACCENT_OPTIONS.some((o) => o.v === v)) return;
  saveAccent(user.id, v);
}

export async function saveMyExplain(v: Explain) {
  const { user } = await requireUser(["admin", "learner"]);
  if (!EXPLAIN_OPTIONS.some((o) => o.v === v)) return;
  saveExplain(user.id, v);
}
