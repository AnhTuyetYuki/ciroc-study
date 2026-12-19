/**
 * Ngôn ngữ trang (tiêu đề, menu, nút, thông báo): 日本語 (mặc định) / English (UK) / Tiếng Việt.
 * Chữ được viết ngay tại chỗ dùng: t("Tiếng Việt", "日本語", "English").
 */
export type UiLang = "ja" | "en" | "vi";

export const UI_LANGS: { v: UiLang; label: string }[] = [
  { v: "ja", label: "日本語" },
  { v: "en", label: "English (UK)" },
  { v: "vi", label: "Tiếng Việt" },
];

export const UI_COOKIE = "ui";

export function parseUi(v: unknown): UiLang {
  return v === "en" || v === "vi" ? v : "ja";
}

/** t(vi, ja, en) → chữ theo ngôn ngữ trang */
export type T = (vi: string, ja: string, en: string) => string;

export function makeT(lang: UiLang): T {
  return (vi, ja, en) => (lang === "vi" ? vi : lang === "en" ? en : ja);
}

/** Thẻ lang của trang (en-GB cho tiếng Anh-Anh) */
export const HTML_LANG: Record<UiLang, string> = { ja: "ja", en: "en-GB", vi: "vi" };

/** Tên vai trò tài khoản [vi, ja, en] */
export const ROLE_LABEL: Record<"admin" | "learner" | "kid", [vi: string, ja: string, en: string]> = {
  admin: ["Quản lý", "管理者", "Admin"],
  learner: ["Người học (từ 6 tuổi)", "学習者（6歳以上）", "Learner (6+)"],
  kid: ["Bé (dưới 6 tuổi)", "子ども（6歳未満）", "Child (under 6)"],
};
