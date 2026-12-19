import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** Ảnh và giọng AI do trang quản lý tạo ra: nằm trong thư mục dữ liệu (DATA_DIR), sao lưu cùng dữ liệu. */
export function dataDir(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR ?? "./data");
}
export const imagesDir = () => path.join(dataDir(), "media", "images");
export const audioDataDir = () => path.join(dataDir(), "audio", "kids");
/** Giọng AI của khu người lớn (từ vựng, câu ví dụ, IPA) */
export const wordsAudioDir = () => path.join(dataDir(), "audio", "words");
export const videosDir = () => path.join(dataDir(), "media", "videos");
/** Giọng AI tạo sẵn đi kèm code (npm run tts:build) */
export const audioPublicDir = () => path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "audio", "kids");

export const IMAGE_FILE = /^[0-9a-f-]{36}\.(png|jpg|webp|gif)$/;
export const AUDIO_FILE = /^[0-9a-f]{16}\.mp3$/;
export const VIDEO_FILE = /^[0-9a-f-]{36}\.(mp4|webm|mov)$/;
/** Giới hạn dung lượng video tải lên */
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024;

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };
const VIDEO_MIME: Record<string, string> = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };

export function imageExt(mime: string): string | null {
  const m = mime.toLowerCase().split(";")[0].trim();
  return Object.entries(MIME).find(([, v]) => v === m)?.[0] ?? (m === "image/jpg" ? "jpg" : null);
}

export function mimeOf(file: string): string {
  const ext = file.split(".").pop() ?? "";
  return MIME[ext] ?? VIDEO_MIME[ext] ?? "application/octet-stream";
}

/** Lưu ảnh, trả về tên file */
export function saveImage(data: Buffer, ext: string): string {
  if (!MIME[ext]) throw new Error("Unsupported image format / 対応していない画像形式です");
  fs.mkdirSync(imagesDir(), { recursive: true });
  const file = `${randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(imagesDir(), file), data);
  return file;
}

export function deleteImage(file: string | null | undefined) {
  if (file && IMAGE_FILE.test(file)) fs.rmSync(path.join(imagesDir(), file), { force: true });
}

/** Nhận dạng ảnh theo nội dung file (không tin tên file/kiểu do trình duyệt gửi) */
export function sniffImage(b: Buffer): string | null {
  if (b.length > 12) {
    if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return "png";
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
    if (b.toString("ascii", 0, 4) === "GIF8") return "gif";
  }
  return null;
}

/** Nhận dạng video theo nội dung file: mp4 / mov (hộp "ftyp"), webm (EBML) */
export function sniffVideo(b: Buffer): "mp4" | "webm" | "mov" | null {
  if (b.length < 12) return null;
  if (b.toString("ascii", 4, 8) === "ftyp") return b.toString("ascii", 8, 10) === "qt" ? "mov" : "mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  return null;
}

export function deleteVideo(file: string | null | undefined) {
  if (file && VIDEO_FILE.test(file)) fs.rmSync(path.join(/*turbopackIgnore: true*/ videosDir(), file), { force: true });
}

