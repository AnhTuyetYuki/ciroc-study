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
/** Giọng AI tạo sẵn đi kèm code (npm run tts:build) */
export const audioPublicDir = () => path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "audio", "kids");

export const IMAGE_FILE = /^[0-9a-f-]{36}\.(png|jpg|webp|gif)$/;
export const AUDIO_FILE = /^[0-9a-f]{16}\.mp3$/;

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

export function imageExt(mime: string): string | null {
  const m = mime.toLowerCase().split(";")[0].trim();
  return Object.entries(MIME).find(([, v]) => v === m)?.[0] ?? (m === "image/jpg" ? "jpg" : null);
}

export function mimeOf(file: string): string {
  return MIME[file.split(".").pop() ?? ""] ?? "application/octet-stream";
}

/** Lưu ảnh, trả về tên file */
export function saveImage(data: Buffer, ext: string): string {
  if (!MIME[ext]) throw new Error("Định dạng ảnh không hỗ trợ");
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
