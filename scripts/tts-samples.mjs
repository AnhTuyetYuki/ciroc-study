#!/usr/bin/env node
// Tạo file nghe thử giọng AI (Google Cloud Text-to-Speech) cho Kevin, Mai, Umi.
//
//   1. Thêm vào file .env:   GOOGLE_TTS_KEY=<API key của Google Cloud>
//   2. Chạy:                 npm run tts:samples
//   3. Mở file tts-samples/index.html bằng trình duyệt để nghe và so sánh.
//
// Script tự lấy danh sách giọng của Google, chọn vài giọng phù hợp cho từng bạn
// (Kevin: giọng nam tiếng Anh, Mai: giọng nữ tiếng Việt, Umi: giọng nữ tiếng Nhật),
// và với loại giọng chỉnh được cao độ thì tạo thêm một bản "cao giọng" cho giống trẻ con.
// Mỗi lần chạy dùng khoảng 2.000 ký tự (nằm trong phần miễn phí của Google).
import fs from "node:fs";
import path from "node:path";

const API = "https://texttospeech.googleapis.com/v1";
const OUT = path.resolve("tts-samples");

/** Câu nghe thử: chào, tên đồ vật, câu hỏi trong trò chơi, câu khen */
export const CHARACTERS = [
  {
    id: "kevin",
    name: "Kevin",
    lang: "en-US",
    gender: "MALE",
    pitch: 4,
    prefer: ["Puck", "Fenrir", "Orus"],
    text: "Hello! I'm Kevin! This is a dog. Woof woof! Where is the cat? Great job!",
  },
  {
    id: "mai",
    name: "Mai",
    lang: "vi-VN",
    gender: "FEMALE",
    pitch: 4,
    prefer: ["Leda", "Aoede", "Kore", "Zephyr"],
    text: "Xin chào! Mình là Mai! Đây là con chó. Gâu gâu! Con mèo ở đâu? Giỏi quá!",
  },
  {
    id: "umi",
    name: "Umi",
    lang: "ja-JP",
    gender: "FEMALE",
    pitch: 3,
    prefer: ["Leda", "Aoede", "Kore", "Zephyr"],
    text: "こんにちは！ うみだよ！ これは いぬ。 わんわん！ ねこは どこ？ すごいね！",
  },
];

/** Loại giọng theo thứ tự ưu tiên, số giọng lấy mỗi loại, có chỉnh cao độ được không */
const TYPES = [
  { key: "Chirp3-HD", max: 3, pitch: false },
  { key: "Neural2", max: 1, pitch: true },
  { key: "Wavenet", max: 1, pitch: true },
];

/** Giọng trẻ trung được ưu tiên (tên giọng Chirp 3 HD), còn lại xếp theo tên */
function rank(name, prefer = []) {
  const i = prefer.findIndex((p) => name.endsWith(`-${p}`));
  return i < 0 ? prefer.length : i;
}

/** Chọn giọng nghe thử cho một nhân vật từ danh sách giọng của Google */
export function pickVoices(voices, c) {
  const out = [];
  for (const t of TYPES) {
    const list = voices
      .filter((v) => v.languageCodes.includes(c.lang) && v.ssmlGender === c.gender && v.name.includes(`-${t.key}-`))
      .sort((a, b) => rank(a.name, c.prefer) - rank(b.name, c.prefer) || a.name.localeCompare(b.name))
      .slice(0, t.max);
    for (const v of list) {
      out.push({ voice: v.name, pitch: 0 });
      if (t.pitch) out.push({ voice: v.name, pitch: c.pitch });
    }
  }
  return out;
}

async function call(url, body) {
  const key = process.env.GOOGLE_TTS_KEY;
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { "X-Goog-Api-Key": key, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json.error?.message ?? res.statusText;
    const hint =
      res.status === 403
        ? "\n→ Kiểm tra: đã bật Cloud Text-to-Speech API chưa, và key có bị giới hạn sang API khác không."
        : res.status === 400 && /API key/i.test(msg)
          ? "\n→ Key không đúng: kiểm tra lại dòng GOOGLE_TTS_KEY trong .env (không có dấu cách, không có ngoặc kép)."
          : "";
    throw new Error(`Google trả lỗi ${res.status}: ${msg}${hint}`);
  }
  return json;
}

async function synthesize(c, s) {
  const audioConfig = { audioEncoding: "MP3", speakingRate: 0.9 };
  if (s.pitch) audioConfig.pitch = s.pitch;
  const r = await call(`${API}/text:synthesize`, {
    input: { text: c.text },
    voice: { languageCode: c.lang, name: s.voice },
    audioConfig,
  });
  return Buffer.from(r.audioContent, "base64");
}

const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

function writeIndex(results) {
  const sections = CHARACTERS.map((c) => {
    const rows = results
      .filter((r) => r.c.id === c.id)
      .map(
        (r) => `      <tr>
        <td><b>${r.no}</b></td>
        <td>${esc(r.s.voice)}${r.s.pitch ? ` <span class="tag">cao giọng +${r.s.pitch}</span>` : ""}</td>
        <td>${r.file ? `<audio controls preload="none" src="${r.file}"></audio>` : `<span class="err">${esc(r.error)}</span>`}</td>
      </tr>`,
      )
      .join("\n");
    return `  <h2>${c.name} <small>${c.lang}</small></h2>
  <p class="text">“${esc(c.text)}”</p>
  <table>
${rows}
  </table>`;
  }).join("\n");
  fs.writeFileSync(
    path.join(OUT, "index.html"),
    `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Nghe thử giọng Kevin, Mai, Umi</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; color: #1e293b; }
  h2 { margin-top: 2rem; } small { color: #64748b; font-weight: normal; }
  .text { background: #fef3c7; padding: .5rem .8rem; border-radius: .6rem; }
  table { border-collapse: collapse; width: 100%; } td { padding: .35rem .5rem; border-bottom: 1px solid #e2e8f0; }
  .tag { background: #e0f2fe; color: #0369a1; border-radius: 1rem; padding: 0 .5rem; font-size: .8rem; }
  .err { color: #be123c; font-size: .85rem; }
</style></head><body>
  <h1>Nghe thử giọng AI cho Kevin, Mai, Umi</h1>
  <p>Ghi lại số thứ tự giọng bạn thích nhất cho từng bạn (ví dụ: Kevin 2, Mai 1, Umi 4) và gửi cho Claude.</p>
${sections}
</body></html>
`,
  );
}

async function main() {
  if (!process.env.GOOGLE_TTS_KEY) {
    console.error("Chưa có key. Thêm dòng sau vào file .env rồi chạy lại:\n  GOOGLE_TTS_KEY=<API key của Google Cloud>");
    process.exit(1);
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const results = [];
  for (const c of CHARACTERS) {
    const { voices = [] } = await call(`${API}/voices?languageCode=${c.lang}`);
    const picks = pickVoices(voices, c);
    console.log(`${c.name}: ${picks.length} giọng nghe thử`);
    if (!picks.length) console.log(`  (Google chưa có giọng ${c.gender === "MALE" ? "nam" : "nữ"} phù hợp cho ${c.lang})`);
    let no = 0;
    for (const s of picks) {
      no++;
      const file = `${c.id}-${String(no).padStart(2, "0")}-${s.voice}${s.pitch ? `-cao${s.pitch}` : ""}.mp3`;
      try {
        fs.writeFileSync(path.join(OUT, file), await synthesize(c, s));
        results.push({ c, s, no, file });
        console.log(`  ${no}. ${s.voice}${s.pitch ? ` (cao giọng +${s.pitch})` : ""}`);
      } catch (e) {
        results.push({ c, s, no, error: e.message.split("\n")[0] });
        console.log(`  ${no}. ${s.voice}: lỗi (${e.message.split("\n")[0]})`);
      }
    }
  }
  writeIndex(results);
  console.log(`\nXong! Mở file này bằng trình duyệt để nghe:\n  ${path.join(OUT, "index.html")}`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("tts-samples.mjs")) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
