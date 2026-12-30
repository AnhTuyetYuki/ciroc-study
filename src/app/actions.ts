"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, homeFor, requireUser, startSession } from "@/lib/auth";
import { EXPLAIN_OPTIONS, type Explain } from "@/content/vocab";
import { addToReview, isKnownWord, QUIZ_KINDS, recordAnswer, recordPractice, saveQuizResult, type QuizKind } from "@/lib/data";
import { verifyPassword } from "@/lib/password.mjs";
import { getUserForLogin, hasSavedUi, saveAccent, saveExplain, saveLevel, saveUi } from "@/lib/users";
import { completeMission, levelsWithWords } from "@/lib/mission";
import { ACCENT_OPTIONS, type Accent } from "@/content/accent";
import { makeT, parseUi, type UiLang } from "@/lib/i18n";
import { getUi, rememberUi } from "@/lib/i18n-server";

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
  const pageUi = await getUi();
  const t = makeT(pageUi);
  if (f && f.count >= MAX_FAILURES && f.until > now) return { error: t("Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.", "間違いが多すぎます。15分後にもう一度お試しください。", "Too many failed attempts. Please try again in 15 minutes."), loginId };

  const password = String(formData.get("password") ?? "");
  const user = loginId ? getUserForLogin(loginId) : undefined;
  if (!user || !verifyPassword(password, user.passwordHash)) {
    failures.set(ip, { count: f && f.until > now ? f.count + 1 : 1, until: now + LOCK_MS });
    return { error: t("ID hoặc mật khẩu chưa đúng.", "IDまたはパスワードが正しくありません。", "Incorrect ID or password."), loginId };
  }
  failures.delete(ip);
  await startSession(user.id);
  // Lần đầu đăng nhập: tài khoản dùng ngôn ngữ đang chọn ở trang đăng nhập
  if (hasSavedUi(user.id)) await rememberUi(user.ui);
  else {
    saveUi(user.id, pageUi);
    await rememberUi(pageUi);
  }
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

/** Cấp độ hiện tại (cho nhiệm vụ mỗi ngày) */
export async function saveMyLevel(levelId: string) {
  const { user } = await requireUser(["admin", "learner"]);
  if (typeof levelId !== "string" || !levelsWithWords().some((l) => l.id === levelId)) return;
  saveLevel(user.id, levelId);
}

/** Làm xong nhiệm vụ 5 phút hôm nay */
export async function finishMission(total: number, correct: number) {
  const { user } = await requireUser(["admin", "learner"]);
  if (!Number.isInteger(total) || !Number.isInteger(correct) || total < 1 || total > 50 || correct < 0 || correct > total) return;
  completeMission(user.id, total, correct);
}

/** Ngôn ngữ trang: lưu vào tài khoản và nhớ trên máy này */
export async function saveMyUi(v: UiLang) {
  const { user, parent } = await requireUser();
  const ui = parseUi(v);
  saveUi((parent ?? user).id, ui);
  await rememberUi(ui);
}

/** Trang đăng nhập: đổi ngôn ngữ trên máy này */
export async function chooseUi(v: UiLang) {
  await rememberUi(parseUi(v));
}
