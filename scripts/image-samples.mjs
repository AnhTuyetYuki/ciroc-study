#!/usr/bin/env node
// Trang xem thử hình cho khu bé: 6 đồ vật × 3 hướng, để chọn phong cách trước khi đổi toàn bộ hình.
//
//   ① Icon 3D: bộ Fluent Emoji 3D của Microsoft (miễn phí, giấy phép MIT), tải từ GitHub
//   ② Tranh AI kiểu sách thiếu nhi (bán thực tế)     } tạo bằng Gemini qua Agent Platform,
//   ③ Ảnh AI giống ảnh chụp thật                      } cần GOOGLE_GEMINI_KEY trong .env
//
// Chạy:  npm run images:samples   rồi mở image-samples/index.html
// Mỗi lần chạy tạo 12 ảnh AI (khoảng ¥70–100, trừ vào tín dụng dùng thử).
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("image-samples");
const AGENT_API = "https://aiplatform.googleapis.com/v1";
const FLUENT = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets";
/** Model tạo ảnh thử lần lượt (model sau dùng khi model trước không có) */
const IMAGE_MODELS = ["gemini-3.1-flash-image", "gemini-2.5-flash-image", "gemini-3-pro-image-preview"];

export const ITEMS = [
  { id: "dog", vi: "con chó", fluent: "Dog", subject: "a friendly puppy dog sitting" },
  { id: "cat", vi: "con mèo", fluent: "Cat", subject: "a cute kitten sitting" },
  { id: "apple", vi: "quả táo", fluent: "Red apple", subject: "a shiny red apple with a green leaf" },
  { id: "car", vi: "ô tô", fluent: "Automobile", subject: "a small red family car, side view" },
  { id: "ball", vi: "quả bóng", fluent: "Soccer ball", subject: "a soccer ball" },
  { id: "three", vi: "số 3", fluent: "Keycap 3", subject: "a big chunky number 3, next to three small red apples in a row" },
];

export const STYLES = {
  book: {
    label: "② Tranh AI kiểu sách thiếu nhi",
    prompt: (s) =>
      `Generate an image: a cute, semi-realistic children's picture-book illustration of ${s}. ` +
      "Soft warm colors, gentle lighting, rounded friendly shapes, realistic proportions. " +
      "Centered, the whole subject visible with some margin, plain pure white background, no text, no letters, no border. Square.",
  },
  photo: {
    label: "③ Ảnh AI giống ảnh chụp",
    prompt: (s) =>
      `Generate an image: a realistic, high-quality photograph of ${s}. ` +
      "Bright soft studio light, sharp focus, natural colors, friendly and appealing for a toddler. " +
      "Centered, the whole subject visible with some margin, plain pure white background, no text, no letters, no watermark. Square.",
  },
};

export const fluentUrl = (name) => `${FLUENT}/${encodeURIComponent(name)}/3D/${name.toLowerCase().replace(/ /g, "_")}_3d.png`;

async function fetchFluent(item) {
  const res = await fetch(fluentUrl(item.fluent));
  if (!res.ok) throw new Error(`GitHub trả lỗi ${res.status}`);
  return { data: Buffer.from(await res.arrayBuffer()), ext: "png" };
}

async function generate(prompt) {
  let last;
  for (const model of IMAGE_MODELS) {
    const res = await fetch(`${AGENT_API}/publishers/google/models/${model}:generateContent`, {
      method: "POST",
      headers: { "X-Goog-Api-Key": process.env.GOOGLE_GEMINI_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1" } },
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part) throw new Error("Gemini không trả về ảnh (có thể bị bộ lọc an toàn chặn)");
      const mime = part.inlineData.mimeType ?? "image/png";
      return { data: Buffer.from(part.inlineData.data, "base64"), ext: mime.includes("jpeg") ? "jpg" : "png", model };
    }
    last = new Error(`Google trả lỗi ${res.status}: ${json.error?.message ?? res.statusText}`);
    last.status = res.status;
    if (res.status !== 400 && res.status !== 404) break; // lỗi key/quyền/hạn mức: không thử model khác
  }
  if (last.status === 403) last.message += "\n→ Kiểm tra key Gemini: chỉ chọn Agent Platform API và gắn với tài khoản dịch vụ ciroc-tts.";
  throw last;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

function cell(r) {
  if (!r) return "<td></td>";
  if (r.error) return `<td><div class="err">${esc(r.error.split("\n")[0])}</div></td>`;
  return `<td><img src="${r.file}" alt=""><small>${esc(r.note ?? "")}</small></td>`;
}

function writeIndex(results) {
  const cols = [["fluent", "① Icon 3D (Fluent)"], ["book", STYLES.book.label], ["photo", STYLES.photo.label]];
  const rows = ITEMS.map(
    (it) => `    <tr><th>${esc(it.vi)}</th>${cols.map(([k]) => cell(results.find((r) => r.item === it.id && r.style === k))).join("")}</tr>`,
  ).join("\n");
  fs.writeFileSync(
    path.join(OUT, "index.html"),
    `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Xem thử hình khu bé</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 1100px; padding: 0 1rem; color: #1e293b; }
  table { border-collapse: separate; border-spacing: .6rem; width: 100%; }
  th { text-align: left; font-size: 1.1rem; }
  thead th { text-align: center; background: #fef3c7; border-radius: .6rem; padding: .5rem; }
  td { background: #fff; border-radius: 1.2rem; box-shadow: 0 1px 4px #0002; text-align: center; padding: .6rem; width: 30%; vertical-align: top; }
  img { width: 100%; max-width: 300px; aspect-ratio: 1; object-fit: contain; border-radius: .8rem; }
  small { display: block; color: #94a3b8; font-size: .7rem; }
  .err { color: #be123c; font-size: .85rem; padding: 2rem .5rem; }
</style></head><body>
  <h1>Xem thử hình cho khu bé</h1>
  <p>Chọn hướng bạn thích nhất (①, ② hoặc ③) rồi báo cho Claude. Có thể ghi thêm nhận xét, ví dụ "② nhưng màu tươi hơn".</p>
  <table>
    <thead><tr><th></th>${cols.map(([, l]) => `<th>${esc(l)}</th>`).join("")}</tr></thead>
${rows}
  </table>
  <p><small>Icon 3D: Fluent Emoji © Microsoft, giấy phép MIT.</small></p>
</body></html>
`,
  );
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const jobs = [];
  for (const it of ITEMS) {
    jobs.push({ item: it.id, style: "fluent", run: () => fetchFluent(it) });
    for (const [k, st] of Object.entries(STYLES)) {
      jobs.push({
        item: it.id,
        style: k,
        run: () => {
          if (!process.env.GOOGLE_GEMINI_KEY) throw new Error("chưa có GOOGLE_GEMINI_KEY trong .env");
          return generate(st.prompt(it.subject));
        },
      });
    }
  }
  const results = [];
  const queue = [...jobs];
  let done = 0;
  async function worker() {
    for (let j; (j = queue.shift()); ) {
      try {
        const { data, ext, model } = await j.run();
        const file = `${j.item}-${j.style}.${ext}`;
        fs.writeFileSync(path.join(OUT, file), data);
        results.push({ item: j.item, style: j.style, file, note: model });
      } catch (e) {
        results.push({ item: j.item, style: j.style, error: e.message });
      }
      process.stdout.write(`\r  ${++done}/${jobs.length}`);
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  console.log();
  writeIndex(results);
  const errors = results.filter((r) => r.error);
  if (errors.length) console.log(`Lỗi ${errors.length} hình. Lỗi đầu tiên (gửi cho Claude nếu cần):\n  ${errors[0].error}`);
  console.log("\nXong! Mở trang xem thử bằng lệnh:\n  start image-samples/index.html");
}

if (process.argv[1]?.endsWith("image-samples.mjs")) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
