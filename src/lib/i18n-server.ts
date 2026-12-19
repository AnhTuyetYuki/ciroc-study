import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getSession } from "./auth";
import { makeT, parseUi, UI_COOKIE, type T, type UiLang } from "./i18n";

/** Ngôn ngữ trang: theo tài khoản đang đăng nhập (chế độ bé: theo tài khoản bố mẹ), chưa đăng nhập thì theo cookie */
export const getUi = cache(async (): Promise<UiLang> => {
  const s = await getSession();
  if (s) return (s.parent ?? s.user).ui;
  return parseUi((await cookies()).get(UI_COOKIE)?.value);
});

export async function getT(): Promise<T> {
  return makeT(await getUi());
}

/** Nhớ ngôn ngữ trên máy này (cho trang đăng nhập sau khi đăng xuất) */
export async function rememberUi(v: UiLang) {
  (await cookies()).set(UI_COOKIE, v, { path: "/", maxAge: 60 * 60 * 24 * 400, sameSite: "lax", httpOnly: true });
}
