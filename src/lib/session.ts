import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Đăng nhập bằng một mật khẩu chung của gia đình.
 * Cookie = "<hết hạn (ms)>.<chữ ký HMAC>" — không lưu gì trên server.
 * Đổi SESSION_SECRET sẽ đăng xuất mọi thiết bị.
 */
export const SESSION_COOKIE = "study_session";
export const SESSION_DAYS = 180;

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("Chưa đặt SESSION_SECRET (ít nhất 16 ký tự)");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`study:${payload}`).digest("base64url");
}

export function createSessionValue(now = Date.now()): string {
  const exp = String(now + SESSION_DAYS * 24 * 60 * 60 * 1000);
  return `${exp}.${sign(exp)}`;
}

export function verifySessionValue(value: string | undefined, now = Date.now()): boolean {
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  const expected = Buffer.from(sign(exp));
  const actual = Buffer.from(sig);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** So sánh mật khẩu với thời gian không đổi (tránh đoán từng ký tự) */
export function checkPassword(input: string): boolean {
  const expected = process.env.FAMILY_PASSWORD;
  if (!expected) throw new Error("Chưa đặt FAMILY_PASSWORD");
  const a = createHmac("sha256", "pw").update(input).digest();
  const b = createHmac("sha256", "pw").update(expected).digest();
  return timingSafeEqual(a, b);
}
