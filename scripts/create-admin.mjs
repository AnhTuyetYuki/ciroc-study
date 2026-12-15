#!/usr/bin/env node
// Tạo (hoặc đặt lại mật khẩu cho) tài khoản quản lý.
//   Máy local:  npm run admin:create
//   Docker:     docker compose exec app node scripts/create-admin.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { openDatabase } from "../src/lib/migrations.mjs";
import { hashPassword, LOGIN_ID_PATTERN, MIN_PASSWORD_LENGTH } from "../src/lib/password.mjs";

// Có bàn phím: hỏi từng dòng (mật khẩu không hiện khi gõ). Không có (vd: printf ... | node ...): đọc lần lượt từng dòng.
const tty = process.stdin.isTTY;
const piped = tty ? [] : fs.readFileSync(0, "utf8").split(/\r?\n/);
const rl = tty ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;

function ask(question, hidden = false) {
  if (!rl) return Promise.resolve(piped.shift() ?? "");
  return new Promise((resolve) => {
    if (!hidden) return rl.question(question, resolve);
    process.stdout.write(question);
    const write = rl._writeToOutput;
    rl._writeToOutput = () => {};
    rl.question("", (a) => {
      rl._writeToOutput = write;
      process.stdout.write("\n");
      resolve(a);
    });
  });
}

const loginId = (await ask("ID đăng nhập (chữ, số, . _ -): ")).trim();
if (!LOGIN_ID_PATTERN.test(loginId)) {
  console.error("ID không hợp lệ (3–32 ký tự: chữ không dấu, số, . _ -)");
  process.exit(1);
}
const name = (await ask("Tên hiển thị: ")).trim() || loginId;
const password = await ask(`Mật khẩu (ít nhất ${MIN_PASSWORD_LENGTH} ký tự): `, true);
rl?.close();
if (password.length < MIN_PASSWORD_LENGTH) {
  console.error("Mật khẩu quá ngắn");
  process.exit(1);
}

const dir = path.resolve(process.env.DATA_DIR ?? "./data");
fs.mkdirSync(dir, { recursive: true });
const db = openDatabase(DatabaseSync, path.join(dir, "study.db"));
const existing = db.prepare("SELECT id FROM users WHERE login_id = ?").get(loginId);
if (existing) {
  db.prepare("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?").run(hashPassword(password), existing.id);
  console.log(`Đã đặt lại mật khẩu và quyền quản lý cho "${loginId}".`);
} else {
  db.prepare(
    "INSERT INTO users (login_id, name, avatar, role, password_hash, created_at) VALUES (?, ?, '🦊', 'admin', ?, ?)",
  ).run(loginId, name, hashPassword(password), Date.now());
  console.log(`Đã tạo tài khoản quản lý "${loginId}".`);
}
db.close();
