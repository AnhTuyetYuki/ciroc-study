"use server";

import { redirect } from "next/navigation";
import { getKidCategory, getKidObject } from "@/lib/kid-content";
import { endSession, exitKidMode, homeFor, requireUser } from "@/lib/auth";
import { normalizeCharacters, parseKidSettings, type CharacterId, type KidSettings } from "@/lib/kid-settings";
import { addFamilyBasket, addSticker, familyBasket, KID_GAMES, setLevel, type KidGame } from "@/lib/kids-data";
import { saveKidSettings } from "@/lib/users";
import { addKidMinute } from "@/lib/family";

/** Học cùng con: cho số hình tìm được vào giỏ chung của cả nhà. Trả về tổng mới. */
export async function addTogether(n: number): Promise<number> {
  await requireUser();
  if (!Number.isInteger(n) || n < 0 || n > 20) return familyBasket();
  return addFamilyBasket(n);
}

/** Khu bé đang mở: cộng 1 phút chơi (chỉ tài khoản bé), cho trang tiến độ cả nhà */
export async function kidTick() {
  const { user } = await requireUser();
  if (user.role === "kid") addKidMinute(user.id);
}

/** Bé tìm đúng: tìm đúng ngay lần đầu thì được nhãn dán. Trả về true nếu là nhãn dán mới. */
export async function recordFind(objectId: string, firstTry: boolean): Promise<boolean> {
  const { user } = await requireUser();
  if (typeof objectId !== "string" || !getKidObject(objectId) || firstTry !== true) return false;
  return addSticker(user.id, objectId);
}

export async function saveLevel(game: KidGame, categoryId: string, level: number) {
  const { user } = await requireUser();
  if (!KID_GAMES.includes(game) || !getKidCategory(categoryId) || typeof level !== "number") return;
  setLevel(user.id, game, categoryId, level);
}

/** Lưu cài đặt khu bé của tài khoản đang dùng (bảng cài đặt đã có khóa bố mẹ) */
export async function saveSettings(settings: KidSettings) {
  const { user } = await requireUser();
  saveKidSettings(user.id, parseKidSettings({ kid: settings }));
}

/** Màn chọn bạn học: lưu các nhân vật bé chọn (không cần khóa bố mẹ) */
export async function saveCharacters(characters: CharacterId[]) {
  const { user } = await requireUser();
  saveKidSettings(user.id, { ...user.kid, characters: normalizeCharacters(characters) });
}

export async function leaveKidMode() {
  const ok = await exitKidMode();
  if (!ok) {
    const { user } = await requireUser();
    redirect(homeFor(user.role));
  }
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
