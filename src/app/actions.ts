"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireLogin } from "@/lib/auth";
import { AVATARS, createProfile, deleteProfile, getProfile, isKnownWord, recordAnswer } from "@/lib/data";
import { checkPassword, createSessionValue, SESSION_COOKIE, SESSION_DAYS } from "@/lib/session";

// Giới hạn số lần nhập sai mật khẩu theo IP (lưu trong bộ nhớ, đủ cho trang gia đình)
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 10;
const LOCK_MS = 15 * 60 * 1000;

function safeNext(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const ip = (await headers()).get("x-real-ip") ?? "local";
  const now = Date.now();
  const f = failures.get(ip);
  if (f && f.count >= MAX_FAILURES && f.until > now) {
    return "Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.";
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    const count = f && f.until > now ? f.count + 1 : 1;
    failures.set(ip, { count, until: now + LOCK_MS });
    return "Mật khẩu chưa đúng.";
  }
  failures.delete(ip);
  (await cookies()).set(SESSION_COOKIE, createSessionValue(now), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function addProfile(_prev: string | null, formData: FormData): Promise<string | null> {
  await requireLogin();
  const name = String(formData.get("name") ?? "").trim();
  const avatar = String(formData.get("avatar") ?? "");
  if (!name || name.length > 20) return "Tên cần từ 1 đến 20 ký tự.";
  if (!AVATARS.includes(avatar)) return "Hãy chọn một hình đại diện.";
  createProfile(name, avatar);
  redirect("/");
}

export async function removeProfile(formData: FormData) {
  await requireLogin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) deleteProfile(id);
  redirect("/profiles");
}

/** Lưu từng câu trả lời ngay khi trả lời (con thoát giữa chừng cũng không mất tiến độ) */
export async function saveAnswer(profileId: number, wordId: string, correct: boolean) {
  await requireLogin();
  if (!Number.isInteger(profileId) || !getProfile(profileId)) return;
  if (typeof wordId !== "string" || !isKnownWord(wordId) || typeof correct !== "boolean") return;
  recordAnswer(profileId, wordId, correct);
}
