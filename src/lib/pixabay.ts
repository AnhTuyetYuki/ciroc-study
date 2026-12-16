import "server-only";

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
  if (!pixabayConfigured()) throw new Error("Chưa có PIXABAY_KEY trên server.");
  const url = new URL("https://pixabay.com/api/");
  url.search = new URLSearchParams({ key: process.env.PIXABAY_KEY ?? "", safesearch: "true", lang: "en", ...params }).toString();
  const res = await fetch(url, { cache: "no-store" });
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 429) throw new Error("Pixabay báo tìm quá nhiều, chờ một phút rồi thử lại.");
    if (/key/i.test(text)) throw new Error("PIXABAY_KEY không đúng: kiểm tra lại trong file .env.");
    throw new Error(`Pixabay trả lỗi ${res.status}: ${text.slice(0, 120)}`);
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
  const r = await call({ id: String(id) });
  const raw = r.hits[0];
  if (!raw) throw new Error("Không tìm thấy ảnh này trên Pixabay.");
  const url = new URL(raw.largeImageURL);
  if (url.protocol !== "https:" || !/(^|\.)pixabay\.com$/.test(url.hostname)) throw new Error("Link ảnh không hợp lệ.");
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Không tải được ảnh (lỗi ${res.status}).`);
  const data = Buffer.from(await res.arrayBuffer());
  if (data.length > 10 * 1024 * 1024) throw new Error("Ảnh quá lớn.");
  return { data, hit: toHit(raw) };
}
