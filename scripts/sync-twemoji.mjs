#!/usr/bin/env node
// Chép những hình Twemoji (SVG) mà trang đang dùng từ node_modules/@twemoji/svg vào public/twemoji/.
// Chạy lại mỗi khi thêm emoji mới vào nội dung:  npm run sync:emoji
// Hình Twemoji: © Twitter/X và các tác giả, giấy phép CC-BY 4.0 (ghi nguồn ở chân trang).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "node_modules/@twemoji/svg");
const out = path.join(root, "public/twemoji");

const EMOJI = /(?:\p{Regional_Indicator}{2})|(?:[0-9#*]️?⃣)|(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)/gu;

function fileName(emoji) {
  const text = emoji.includes("‍") ? emoji : emoji.replace(/️/g, "");
  return [...text].map((ch) => ch.codePointAt(0).toString(16)).join("-") + ".svg";
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx)$/.test(e.name) && !e.name.endsWith(".test.ts")) yield p;
  }
}

const used = new Set();
for (const file of walk(path.join(root, "src"))) {
  // chỉ lấy emoji nằm trong chuỗi "..." hoặc '...'
  for (const lit of fs.readFileSync(file, "utf8").matchAll(/"([^"\n]*)"|'([^'\n]*)'/g)) {
    for (const m of (lit[1] ?? lit[2]).matchAll(EMOJI)) used.add(m[0]);
  }
}

fs.mkdirSync(out, { recursive: true });
const keep = new Set();
const missing = [];
for (const e of used) {
  const name = fileName(e);
  if (fs.existsSync(path.join(src, name))) {
    fs.copyFileSync(path.join(src, name), path.join(out, name));
    keep.add(name);
  } else if (!/^[©®™‼⁉]$/.test(e)) {
    missing.push(`${e} (${name})`);
  }
}
for (const f of fs.readdirSync(out)) if (!keep.has(f)) fs.rmSync(path.join(out, f));
console.log(`Đã chép ${keep.size} hình vào public/twemoji/`);
if (missing.length) console.warn("Không có trong Twemoji:", missing.join(", "));
