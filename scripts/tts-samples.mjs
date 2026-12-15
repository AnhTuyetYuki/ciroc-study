#!/usr/bin/env node
// Tạo file nghe thử giọng AI (Google Cloud Text-to-Speech) cho Kevin, Mai, Umi.
//
//   1. Thêm vào file .env:
//        GOOGLE_TTS_KEY=<key chỉ cho Cloud Text-to-Speech API>
//        GOOGLE_GEMINI_KEY=<key chỉ cho Agent Platform API, gắn với tài khoản dịch vụ>   (không bắt buộc)
//   2. Chạy:                 npm run tts:samples
//   3. Mở file tts-samples/index.html bằng trình duyệt để nghe và so sánh.
//
// Google không cho một key dùng chung hai API trên, nên giọng Gemini cần key riêng.
// Không có GOOGLE_GEMINI_KEY, hoặc giọng Gemini bị lỗi: các giọng khác vẫn được tạo bình thường.
//
// Các kiểu giọng được tạo:
//   - Gemini-TTS: giọng có lời dặn phong cách ("nói như bé 5 tuổi vui vẻ…"), tự nhiên và nhiều cảm xúc nhất
//   - Chirp 3 HD: giọng tự nhiên, đọc rõ
//   - Neural2 / WaveNet: chỉnh được cao độ, có thêm bản nâng giọng +6 và +8
// Trang nghe thử có thanh trượt "độ trẻ" (phát nhanh + cao hơn một chút) để chọn mức vừa tai.
// Mỗi lần chạy dùng vài nghìn ký tự (rất ít; tính vào tín dụng dùng thử / phần miễn phí của Google).
import fs from "node:fs";
import path from "node:path";

const API = "https://texttospeech.googleapis.com/v1";
const AGENT_API = "https://aiplatform.googleapis.com/v1";
const OUT = path.resolve("tts-samples");

/** Model Gemini-TTS thử lần lượt (model sau dùng khi model trước không có hoặc không hỗ trợ ngôn ngữ) */
const GEMINI_MODELS = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-tts", "gemini-2.5-flash-preview-tts"];

/** Câu nghe thử: chào, tên đồ vật, tiếng kêu, câu hỏi trong trò chơi, câu khen */
export const CHARACTERS = [
  {
    id: "kevin",
    name: "Kevin",
    lang: "en-US",
    gender: "MALE",
    prefer: ["Puck", "Fenrir", "Orus"],
    gemini: ["Puck", "Fenrir"],
    style:
      "Say this as Kevin, a cheerful, playful 5-year-old American boy talking to a toddler. " +
      "Bright, high, bouncy child-like voice, very excited and friendly, smiling while speaking, short pauses between sentences.",
    text: "Hello! I'm Kevin! This is a dog. Woof woof! Where is the cat? Great job!",
  },
  {
    id: "mai",
    name: "Mai",
    lang: "vi-VN",
    gender: "FEMALE",
    prefer: ["Leda", "Aoede", "Kore", "Zephyr"],
    gemini: ["Leda", "Zephyr", "Aoede"],
    style:
      "Say this in Vietnamese as Mai, a sweet, cheerful 5-year-old Vietnamese girl talking to a toddler. " +
      "Bright, high, cute child-like voice, clear northern Vietnamese pronunciation, warm and excited, short pauses between sentences.",
    text: "Xin chào! Mình là Mai! Đây là con chó. Gâu gâu! Con mèo ở đâu? Giỏi quá!",
  },
  {
    id: "umi",
    name: "Umi",
    lang: "ja-JP",
    gender: "FEMALE",
    prefer: ["Leda", "Aoede", "Kore", "Zephyr"],
    gemini: ["Leda", "Zephyr", "Aoede"],
    style:
      "Say this in Japanese as Umi, a cute, cheerful 5-year-old Japanese girl talking to a toddler. " +
      "Bright, high, gentle child-like voice like a children's TV show, very friendly, short pauses between sentences.",
    text: "こんにちは！ うみだよ！ これは いぬ。 わんわん！ ねこは どこ？ すごいね！",
  },
];

/** Loại giọng thường: số giọng lấy mỗi loại, các mức nâng cao độ (nửa cung) */
const TYPES = [
  { key: "Chirp3-HD", max: 2, pitches: [0] },
  { key: "Neural2", max: 1, pitches: [0, 6, 8] },
  { key: "Wavenet", max: 1, pitches: [0, 6, 8] },
];

/** Giọng trẻ trung được ưu tiên (tên giọng Chirp 3 HD), còn lại xếp theo tên */
function rank(name, prefer = []) {
  const i = prefer.findIndex((p) => name.endsWith(`-${p}`));
  return i < 0 ? prefer.length : i;
}

/** Danh sách bản nghe thử cho một nhân vật: Gemini-TTS trước, rồi các giọng thường của Google */
export function pickVoices(voices, c) {
  const out = c.gemini.map((v) => ({ kind: "gemini", voice: v, pitch: 0 }));
  for (const t of TYPES) {
    const list = voices
      .filter((v) => v.languageCodes.includes(c.lang) && v.ssmlGender === c.gender && v.name.includes(`-${t.key}-`))
      .sort((a, b) => rank(a.name, c.prefer) - rank(b.name, c.prefer) || a.name.localeCompare(b.name))
      .slice(0, t.max);
    for (const v of list) for (const pitch of t.pitches) out.push({ kind: t.key, voice: v.name, pitch });
  }
  return out;
}

async function call(url, body, keyName = "GOOGLE_TTS_KEY") {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { "X-Goog-Api-Key": process.env[keyName], "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json.error?.message ?? res.statusText;
    const gem = keyName === "GOOGLE_GEMINI_KEY";
    const hint =
      res.status === 400 && /API key/i.test(msg)
        ? `\n→ Key không đúng: kiểm tra lại dòng ${keyName} trong .env (không có dấu cách, không có ngoặc kép).`
        : res.status === 403
          ? gem
            ? "\n→ Kiểm tra: key Gemini đã gắn với tài khoản dịch vụ có vai trò Vertex AI ユーザー chưa, và đã chờ vài phút chưa."
            : "\n→ Kiểm tra: đã bật Cloud Text-to-Speech API chưa, và key có bị giới hạn sang API khác không."
          : "";
    const err = new Error(`Google trả lỗi ${res.status}: ${msg}${hint}`);
    err.status = res.status;
    throw err;
  }
  return json;
}

/** Bọc âm thanh PCM 16-bit (Gemini trả về) thành file WAV để trình duyệt phát được */
export function pcmToWav(pcm, rate = 24000, channels = 1) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Model Gemini đã chạy được lần trước: thử trước ở các lần sau */
let geminiModel;

/** Giọng Gemini qua Agent Platform (generateContent). Trả về { audio, ext: "wav", label } */
async function synthesizeGemini(c, s) {
  if (!process.env.GOOGLE_GEMINI_KEY) {
    const err = new Error("chưa có GOOGLE_GEMINI_KEY trong .env");
    err.skip = true;
    throw err;
  }
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  const models = geminiModel ? [geminiModel, ...GEMINI_MODELS.filter((m) => m !== geminiModel)] : GEMINI_MODELS;
  const body = {
    contents: [{ role: "user", parts: [{ text: `${c.style}\nRead aloud only this text, nothing else:\n${c.text}` }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: s.voice } } },
    },
  };
  let last;
  for (const model of models) {
    const urls = [`${AGENT_API}/publishers/google/models/${model}:generateContent`];
    if (project) urls.push(`${AGENT_API}/projects/${project}/locations/global/publishers/google/models/${model}:generateContent`);
    for (const url of urls) {
      try {
        const r = await call(url, body, "GOOGLE_GEMINI_KEY");
        const part = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        if (!part) throw new Error("Gemini không trả về âm thanh");
        const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType ?? "")?.[1] ?? 24000);
        const raw = Buffer.from(part.inlineData.data, "base64");
        const audio = /wav/i.test(part.inlineData.mimeType ?? "") ? raw : pcmToWav(raw, rate);
        geminiModel = model;
        return { audio, ext: "wav", label: model };
      } catch (e) {
        last = e;
        if (e.status === 400 && /API key/i.test(e.message)) throw e; // key sai: không thử tiếp
      }
    }
  }
  throw last;
}

/** Tạo âm thanh. Trả về { audio, ext, label } (label = model Gemini đã dùng) */
async function synthesize(c, s) {
  if (s.kind === "gemini") return synthesizeGemini(c, s);
  const audioConfig = { audioEncoding: "MP3", speakingRate: 0.95 };
  if (s.pitch) audioConfig.pitch = s.pitch;
  const r = await call(`${API}/text:synthesize`, {
    input: { text: c.text },
    voice: { languageCode: c.lang, name: s.voice },
    audioConfig,
  });
  return { audio: Buffer.from(r.audioContent, "base64"), ext: "mp3" };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

function describe(r) {
  if (r.s.kind === "gemini") return `Gemini · ${esc(r.s.voice)} <span class="tag gem">giọng trẻ em theo lời dặn</span>${r.label ? ` <small>${esc(r.label)}</small>` : ""}`;
  return `${esc(r.s.voice)}${r.s.pitch ? ` <span class="tag">cao giọng +${r.s.pitch}</span>` : ""}`;
}

function writeIndex(results) {
  const sections = CHARACTERS.map((c) => {
    const rows = results
      .filter((r) => r.c.id === c.id)
      .map(
        (r) => `      <tr>
        <td><b>${r.no}</b></td>
        <td>${describe(r)}</td>
        <td>${r.file ? `<audio controls preload="none" src="${r.file}"></audio>` : `<span class="err">${esc(r.error)}</span>`}</td>
      </tr>`,
      )
      .join("\n");
    return `  <section data-char="${c.id}">
    <h2>${c.name} <small>${c.lang}</small></h2>
    <p class="text">“${esc(c.text)}”</p>
    <label class="young">Độ trẻ: <input type="range" min="1" max="1.4" step="0.05" value="1"> <b>1.00</b>
      <small>(kéo sang phải: giọng cao và nhanh hơn; áp dụng cho mọi giọng của ${c.name})</small></label>
    <table>
${rows}
    </table>
  </section>`;
  }).join("\n");
  fs.writeFileSync(
    path.join(OUT, "index.html"),
    `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Nghe thử giọng Kevin, Mai, Umi</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 900px; margin: 2rem auto; padding: 0 1rem; color: #1e293b; }
  h2 { margin: 2.2rem 0 .4rem; } small { color: #64748b; font-weight: normal; }
  .text { background: #fef3c7; padding: .5rem .8rem; border-radius: .6rem; }
  .young { display: block; background: #ecfdf5; padding: .5rem .8rem; border-radius: .6rem; margin: .5rem 0; }
  .young input { width: 220px; vertical-align: middle; }
  table { border-collapse: collapse; width: 100%; } td { padding: .35rem .5rem; border-bottom: 1px solid #e2e8f0; }
  .tag { background: #e0f2fe; color: #0369a1; border-radius: 1rem; padding: 0 .5rem; font-size: .8rem; }
  .tag.gem { background: #fce7f3; color: #be185d; }
  .err { color: #be123c; font-size: .85rem; }
</style></head><body>
  <h1>Nghe thử giọng AI cho Kevin, Mai, Umi</h1>
  <p>Chọn giọng thích nhất cho từng bạn, chỉnh <b>độ trẻ</b> cho vừa tai, rồi gửi cho Claude số thứ tự và độ trẻ
     (ví dụ: <i>Kevin 2 – 1.15, Mai 1 – 1.20, Umi 3 – 1.10</i>).</p>
${sections}
<script>
  // Độ trẻ = phát nhanh hơn và không giữ cao độ → giọng cao, "nhỏ" hơn (cách phim hoạt hình hay dùng)
  for (const sec of document.querySelectorAll("section")) {
    const range = sec.querySelector("input"), out = sec.querySelector(".young b");
    const apply = () => {
      out.textContent = Number(range.value).toFixed(2);
      for (const a of sec.querySelectorAll("audio")) {
        a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false;
        a.playbackRate = Number(range.value);
      }
    };
    range.addEventListener("input", apply);
    for (const a of sec.querySelectorAll("audio")) a.addEventListener("play", apply);
    apply();
  }
</script>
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
    let no = 0;
    for (const s of picks) {
      no++;
      const name = s.kind === "gemini" ? `gemini-${s.voice}` : s.voice;
      const base = `${c.id}-${String(no).padStart(2, "0")}-${name}${s.pitch ? `-cao${s.pitch}` : ""}`;
      const label = `${name}${s.pitch ? ` (cao giọng +${s.pitch})` : ""}`;
      try {
        const { audio, ext, label: model } = await synthesize(c, s);
        const file = `${base}.${ext}`;
        fs.writeFileSync(path.join(OUT, file), audio);
        results.push({ c, s, no, file, label: model });
        console.log(`  ${no}. ${label}${model ? ` [${model}]` : ""}`);
      } catch (e) {
        // Lỗi key/quyền của Text-to-Speech: dừng hẳn. Lỗi của Gemini: ghi lại rồi làm tiếp.
        if (s.kind !== "gemini" && (e.status === 403 || (e.status === 400 && /API key/i.test(e.message)))) throw e;
        const msg = e.message.split("\n")[0];
        results.push({ c, s, no, error: msg, full: e.message });
        console.log(`  ${no}. ${label}: lỗi (${msg})`);
      }
    }
  }
  writeIndex(results);
  const gemErrors = results.filter((r) => r.s.kind === "gemini" && r.error);
  if (gemErrors.length) console.log(`\nGiọng Gemini lỗi ${gemErrors.length} dòng. Lỗi đầu tiên (gửi cho Claude nếu cần):\n  ${gemErrors[0].full}`);
  console.log(`\nXong! Mở trang nghe thử bằng lệnh:\n  start tts-samples/index.html`);
}

if (process.argv[1]?.endsWith("tts-samples.mjs")) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
