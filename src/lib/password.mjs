// Băm mật khẩu bằng scrypt (có sẵn trong Node). Dùng chung cho app và scripts/create-admin.mjs.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const N = 16384, R = 8, P = 1, KEYLEN = 64;

/** @param {string} password */
export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/** @param {string} password @param {string} stored */
export function verifyPassword(password, stored) {
  const [kind, saltB64, hashB64] = stored.split("$");
  if (kind !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N, r: R, p: P });
  return timingSafeEqual(expected, actual);
}

export const LOGIN_ID_PATTERN = /^[a-z0-9._-]{3,32}$/i;
export const MIN_PASSWORD_LENGTH = 6;
