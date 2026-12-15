#!/usr/bin/env node
// Tạo sẵn file giọng AI (MP3) cho mọi câu nhân vật nói trong khu bé.
//
//   1. File .env có dòng:  GOOGLE_TTS_KEY=<key cho Cloud Text-to-Speech API>
//   2. Chạy:               npm run tts:build
//   3. Đưa lên GitHub:     git add public/audio src/content/kids-audio.json && git commit -m "Giọng AI" && git push
//
// Chỉ tạo câu còn thiếu (lần sau thêm nội dung thì chỉ tạo phần mới); file không còn dùng sẽ bị xóa.
// Giọng của từng bạn nằm trong src/lib/kid-voices.mjs. Danh sách câu: kidLines() trong src/content/kids.ts.
// Câu nào chưa có file thì trang dùng giọng đọc của máy.
import fs from "node:fs";
import path from "node:path";
import { kidLines } from "../src/content/kids.ts";
import { AUDIO_DIR, audioKey, VOICES } from "../src/lib/kid-voices.mjs";

const API = "https://texttospeech.googleapis.com/v1/text:synthesize";
const PUBLIC_DIR = path.resolve("public", AUDIO_DIR);
const MANIFEST = path.resolve("src/content/kids-audio.json");
const PARALLEL = 4;

/** Danh sách việc cần làm: mỗi nhân vật × mỗi câu (không trùng) */
export function plan() {
  const jobs = [];
  for (const c of Object.keys(VOICES)) {
    const seen = new Set();
    for (const tri of kidLines()) {
      const text = tri[VOICES[c].lang].trim();
      const key = audioKey(c, text);
      if (seen.has(key)) continue;
      seen.add(key);
      jobs.push({ c, text, key, file: path.join(PUBLIC_DIR, c, `${key}.mp3`) });
    }
  }
  return jobs;
}

async function synthesize(c, text) {
  const v = VOICES[c];
  const audioConfig = { audioEncoding: "MP3", speakingRate: v.speakingRate };
  if (v.pitch) audioConfig.pitch = v.pitch;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(API, {
      method: "POST",
      headers: { "X-Goog-Api-Key": process.env.GOOGLE_TTS_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ input: { text }, voice: { languageCode: v.languageCode, name: v.voice }, audioConfig }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return Buffer.from(json.audioContent, "base64");
    const msg = `Google trả lỗi ${res.status}: ${json.error?.message ?? res.statusText}`;
    const fatal = res.status === 400 || res.status === 401 || res.status === 403;
    if (fatal || attempt >= 4) {
      const err = new Error(msg);
      err.fatal = fatal;
      throw err;
    }
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt)); // 429/5xx: chờ rồi thử lại
  }
}

async function main() {
  if (!process.env.GOOGLE_TTS_KEY) {
    console.error("Chưa có key. Thêm dòng sau vào file .env rồi chạy lại:\n  GOOGLE_TTS_KEY=<API key của Google Cloud>");
    process.exit(1);
  }
  const jobs = plan();
  const todo = jobs.filter((j) => !fs.existsSync(j.file));
  const chars = todo.reduce((n, j) => n + j.text.length, 0);
  console.log(`${jobs.length} câu, cần tạo ${todo.length} file (${chars} ký tự).`);

  let done = 0;
  const failed = [];
  const queue = [...todo];
  async function worker() {
    for (let j; (j = queue.shift()); ) {
      try {
        const audio = await synthesize(j.c, j.text);
        fs.mkdirSync(path.dirname(j.file), { recursive: true });
        fs.writeFileSync(j.file, audio);
      } catch (e) {
        if (e.fatal && !failed.length) console.error(`\n${e.message}`);
        failed.push({ j, e });
        if (e.fatal) queue.length = 0; // key/quyền sai: dừng, không gọi tiếp
      }
      done++;
      if (done % 25 === 0 || done === todo.length) process.stdout.write(`\r  ${done}/${todo.length}`);
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  if (todo.length) console.log();

  // Xóa file không còn dùng
  const keep = new Set(jobs.map((j) => j.file));
  let removed = 0;
  for (const c of Object.keys(VOICES)) {
    const dir = path.join(PUBLIC_DIR, c);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      if (!keep.has(full)) {
        fs.rmSync(full);
        removed++;
      }
    }
  }

  // Danh sách file có thật (trang chỉ phát file có trong danh sách)
  const manifest = {};
  for (const c of Object.keys(VOICES)) {
    manifest[c] = jobs.filter((j) => j.c === c && fs.existsSync(j.file)).map((j) => j.key).sort();
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0).replace(/\],/g, "],\n") + "\n");

  const total = Object.values(manifest).reduce((n, l) => n + l.length, 0);
  console.log(`Có ${total}/${jobs.length} file giọng AI${removed ? `, đã xóa ${removed} file cũ` : ""}.`);
  if (failed.length) {
    console.log(`Lỗi ${failed.length} câu. Lỗi đầu tiên: ${failed[0].e.message}`);
    console.log("Chạy lại lệnh để thử tiếp các câu còn thiếu.");
    process.exit(1);
  }
  console.log("\nXong! Đưa lên GitHub bằng lệnh:\n  git add public/audio src/content/kids-audio.json\n  git commit -m \"Giọng AI cho khu bé\"\n  git push");
}

if (process.argv[1]?.endsWith("tts-build.mjs")) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
