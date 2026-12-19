import "server-only";
import { getT } from "@/lib/i18n-server";

/**
 * Tìm ảnh miễn phí trên Pixabay (https://pixabay.com/api/docs/).
 * Cần PIXABAY_KEY trong môi trường của server. Ảnh được chọn sẽ tải về lưu trên server
 * (Pixabay không cho dùng link ảnh của họ lâu dài).
 */

export type PixabayType = "vector" | "illustration" | "photo";
export const PIXABAY_TYPES: PixabayType[] = ["vector", "illustration", "photo"];

export type PixabayHit = {
  id: number;
  preview: string;
  width: number;
  height: number;
  tags: string;
  user: string;
  userUrl: string;
  pageUrl: string;
};

type RawHit = {
  id: number;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  tags: string;
  user: string;
  user_id: number;
  pageURL: string;
};

export function pixabayConfigured(): boolean {
  return !!process.env.PIXABAY_KEY;
}

async function call(params: Record<string, string>): Promise<{ totalHits: number; hits: RawHit[] }> {
  const t = await getT();
  if (!pixabayConfigured()) throw new Error(t("Chưa có PIXABAY_KEY trên server.", "サーバーに PIXABAY_KEY がありません。", "PIXABAY_KEY is not set on the server."));
  const url = new URL("https://pixabay.com/api/");
  url.search = new URLSearchParams({ key: process.env.PIXABAY_KEY ?? "", safesearch: "true", lang: "en", ...params }).toString();
  const res = await fetch(url, { cache: "no-store" });
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 429) throw new Error(t("Pixabay báo tìm quá nhiều, chờ một phút rồi thử lại.", "Pixabay の検索回数が多すぎます。1分ほど待ってからもう一度お試しください。", "Too many Pixabay searches. Wait a minute and try again."));
    if (/key/i.test(text)) throw new Error(t("PIXABAY_KEY không đúng: kiểm tra lại trong file .env.", "PIXABAY_KEY が正しくありません。.env ファイルを確認してください。", "PIXABAY_KEY is wrong: check it in the .env file."));
    throw new Error(`${t("Pixabay trả lỗi", "Pixabay のエラー", "Pixabay error")} ${res.status}: ${text.slice(0, 120)}`);
  }
  return JSON.parse(text);
}

function toHit(h: RawHit): PixabayHit {
  return {
    id: h.id,
    preview: h.webformatURL,
    width: h.imageWidth,
    height: h.imageHeight,
    tags: h.tags,
    user: h.user,
    userUrl: `https://pixabay.com/users/${encodeURIComponent(h.user)}-${h.user_id}/`,
    pageUrl: h.pageURL,
  };
}

export async function searchPixabay(q: string, type: PixabayType, page: number): Promise<{ hits: PixabayHit[]; total: number }> {
  const r = await call({ q: q.slice(0, 100), image_type: type, per_page: "24", page: String(page) });
  return { hits: r.hits.map(toHit), total: r.totalHits };
}

/** Tải ảnh lớn của một kết quả (lấy lại theo id, không tin link do trình duyệt gửi) */
export async function downloadPixabay(id: number): Promise<{ data: Buffer; hit: PixabayHit }> {
  const t = await getT();
  const r = await call({ id: String(id) });
  const raw = r.hits[0];
  if (!raw) throw new Error(t("Không tìm thấy ảnh này trên Pixabay.", "Pixabay にこの画像が見つかりません。", "This image was not found on Pixabay."));
  const url = new URL(raw.largeImageURL);
  if (url.protocol !== "https:" || !/(^|\.)pixabay\.com$/.test(url.hostname)) throw new Error(t("Link ảnh không hợp lệ.", "画像のリンクが正しくありません。", "Invalid image link."));
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${t("Không tải được ảnh", "画像をダウンロードできませんでした", "Could not download the image")} (${res.status}).`);
  const data = Buffer.from(await res.arrayBuffer());
  if (data.length > 10 * 1024 * 1024) throw new Error(t("Ảnh quá lớn.", "画像が大きすぎます。", "The image is too large."));
  return { data, hit: toHit(raw) };
}
