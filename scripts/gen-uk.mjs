/**
 * Sinh src/content/vocab-uk-words.ts: phiên âm Anh-Anh + từ Anh-Anh (nếu khác) cho từ vựng mặc định.
 *
 *   node scripts/gen-uk.mjs <britfone.csv> <words.json>
 *
 * - britfone.csv: từ điển Britfone (MIT, © 2017 Jose Llarena), https://github.com/JoseLlarena/Britfone
 * - words.json: [{ en, ipa, pos, spell }] — danh sách từ hiện có (spell = ukSpell(en), cách viết Anh-Anh) (phiên âm Anh-Mỹ dùng để biết từ nào được nhấn
 *   trong cụm từ, và để đoán phiên âm khi Britfone không có từ đó).
 */
import { readFileSync, writeFileSync } from "node:fs";

const [csvPath, wordsPath] = process.argv.slice(2);
if (!csvPath || !wordsPath) {
  console.error("Cách dùng: node scripts/gen-uk.mjs <britfone.csv> <words.json>");
  process.exit(1);
}

// ── Từ khác nhau giữa Anh-Anh và Anh-Mỹ (theo cả mục từ) ──────────────────────
const UK_WORD = {
  apartment: "flat",
  elevator: "lift",
  cookie: "biscuit",
  candy: "sweets",
  pants: "trousers",
  sweater: "jumper",
  sneakers: "trainers",
  diaper: "nappy",
  stroller: "pushchair",
  vacation: "holiday",
  sidewalk: "pavement",
  subway: "underground",
  movie: "film",
  "horror movie": "horror film",
  soccer: "football",
  eraser: "rubber",
  eggplant: "aubergine",
  closet: "wardrobe",
  fall: "autumn",
  "trash can": "bin",
  "take out the trash": "take out the rubbish",
  "gas station": "petrol station",
  "parking lot": "car park",
  pacifier: "dummy",
  crib: "cot",
  pajamas: "pyjamas",
  takeout: "takeaway",
  resume: "CV",
  semester: "term",
  principal: "head teacher",
  truck: "lorry",
  "french fries": "chips",
  "potato chips": "crisps",
  zucchini: "courgette",
  faucet: "tap",
  flashlight: "torch",
  "cell phone": "mobile phone",
  cellphone: "mobile phone",
  math: "maths",
  mom: "mum",
  mommy: "mummy",
  "zip code": "postcode",
  "movie theater": "cinema",
  "garbage": "rubbish",
  trash: "rubbish",
  "drugstore": "chemist",
};
// Chỉ đổi "fall" khi là danh từ (mùa thu)
const ONLY_POS = { fall: /\bn\b/ };

// Phiên âm viết tay cho chữ viết tắt / từ Britfone không có
const MANUAL = { cv: "ˌsiːˈviː", tv: "ˌtiːˈviː", ok: "ˌəʊˈkeɪ", okay: "ˌəʊˈkeɪ", itinerary: "aɪˈtɪnərəri", sedentary: "ˈsedəntri", housekeeping: "ˈhaʊskiːpɪŋ", deforestation: "diːˌfɒrɪˈsteɪʃən", pyjamas: "pəˈdʒɑːməz", takeaway: "ˈteɪkəweɪ", pushchair: "ˈpʊʃtʃeə", "double-edged": "ˌdʌbəlˈedʒd", aeroplane: "ˈeərəpleɪn" };

// Thể yếu của từ chức năng khi không được nhấn trong cụm từ
const WEAK = { a: "ə", an: "ən", the: "ðə", to: "tə", of: "əv", and: "ənd", for: "fə", at: "ət", can: "kən", you: "ju", your: "jə", me: "mi", be: "bi", from: "frəm", some: "səm", as: "əz", was: "wəz", are: "ə", or: "ə", but: "bət", them: "ðəm", us: "əs", him: "ɪm", her: "ə", do: "du", does: "dəz", have: "həv", has: "həz", been: "bɪn", that: "ðət", there: "ðə", by: "baɪ", on: "ɒn", in: "ɪn", it: "ɪt", up: "ʌp", out: "aʊt", with: "wɪð", my: "maɪ", I: "aɪ", i: "aɪ", is: "ɪz", one: "wʌn", into: "ˈɪntə", onto: "ˈɒntə", than: "ðən" };

// ── Đọc Britfone ──────────────────────────────────────────────────────────────
/** từ → các cách đọc (thường cách đầu là thể yếu, ví dụ ARE(1) ə, ARE(2) ˈɑː) */
const variants = new Map();
for (const line of readFileSync(csvPath, "utf8").split("\n")) {
  const i = line.indexOf(",");
  if (i < 0) continue;
  const w = line.slice(0, i).trim().toLowerCase().replace(/\(\d+\)$/, "");
  if (!variants.has(w)) variants.set(w, []);
  variants.get(w).push(line.slice(i + 1).trim().split(/\s+/));
}
/** Cách đọc có nhấn (thể mạnh) nếu có, không thì cách đầu tiên */
const dict = new Map([...variants].map(([w, vs]) => [w, vs.find((v) => v.some((t) => t.startsWith("ˈ"))) ?? vs[0]]));

const VOWEL = /[aeiouəɪʊɛæɒɔɑɐɜʌ]/;
const ONSET2 = new Set("pr pl pj br bl bj tr tw tj dr dw dj kr kl kw kj gr gl gw fr fl fj θr θw ʃr sp st sk sm sn sl sw sf sj mj nj vj hj lj".split(" "));
const ONSET3 = new Set("spr spl spj str stj skr skw skl skj".split(" "));
const MAP = { "ɐ": "ʌ", "ɛə": "eə", "ɛ": "e", "ɹ": "r", "ɡ": "g" };

/** Britfone → ký hiệu quen dùng, dấu nhấn đặt ở đầu âm tiết */
function fromBritfone(tokens, { monoNoStress = true, keepSecondary = false } = {}) {
  const ph = [];
  const marks = [];
  for (const t of tokens) {
    const m = /^([ˈˌ]?)(.*)$/.exec(t);
    ph.push(MAP[m[2]] ?? m[2]);
    marks.push(m[1]);
  }
  const vowels = ph.filter((p) => VOWEL.test(p)).length;
  const at = new Array(ph.length).fill("");
  ph.forEach((p, i) => {
    if (!marks[i] || !VOWEL.test(p)) return;
    let j = i;
    const cons = [];
    while (j > 0 && !VOWEL.test(ph[j - 1])) cons.unshift(ph[--j]);
    // lấy phần cuối dài nhất của cụm phụ âm làm đầu âm tiết
    let take = Math.min(cons.length, 1);
    if (cons.length >= 2 && ONSET2.has(cons.slice(-2).join(""))) take = 2;
    if (cons.length >= 3 && ONSET3.has(cons.slice(-3).join(""))) take = 3;
    if (cons.length === 1 && cons[0] === "ŋ") take = 0;
    at[i - take] = marks[i];
  });
  if (monoNoStress && vowels <= 1) at.fill("");
  // Britfone đánh nhấn phụ rất nhiều sau nhấn chính (təˈmɑːˌtəʊ): bỏ, trừ khi phiên âm Mỹ cũng có
  if (!keepSecondary) {
    const p = at.indexOf("ˈ");
    if (p >= 0) for (let k = p + 1; k < at.length; k++) if (at[k] === "ˌ") at[k] = "";
  }
  return ph.map((p, i) => at[i] + p).join("");
}

/** Đoán phiên âm Anh-Anh từ phiên âm Anh-Mỹ (khi Britfone không có từ) */
const V = "aeiouəɪʊæɒɔɑʌɜɛɝɚ";
function fromUs(us, spelling) {
  let s = us;
  const noV = `(?![${V}])`;
  s = s.replace(new RegExp(`ɑr${noV}`, "g"), "ɑː").replace(new RegExp(`ɔr${noV}`, "g"), "ɔː");
  // trước nguyên âm: forest, euphoric → ɒr; wearable → eər
  s = s.replace(new RegExp(`ɔr(?=[${V}])`, "g"), "ɒr").replace(new RegExp(`ɛr(?=[${V}])`, "g"), "eər");
  s = s.replace(new RegExp(`ɛr${noV}`, "g"), "eə").replace(new RegExp(`ɪr${noV}`, "g"), "ɪə").replace(new RegExp(`ʊr${noV}`, "g"), "ʊə");
  s = s.replace(new RegExp(`ɚ(?=[${V}])`, "g"), "ər").replace(new RegExp(`ɝ(?=[${V}])`, "g"), "ɜːr");
  s = s.replace(/ɝ/g, "ɜː").replace(/ɚ/g, "ə");
  s = s.replace(/oʊ/g, "əʊ").replace(/ɛ/g, "e");
  s = s.replace(/ɔ(?![ɪː])/g, "ɔː");
  s = s.replace(/ɑ(?!ː)/g, /o/.test(spelling) ? "ɒ" : "ɑː");
  // âm tiết có nhấn: i → iː, u → uː (sau t, d, n: juː như new, due)
  const stressed = (off) => {
    for (let k = off - 1; k >= 0; k--) {
      if (s[k] === "ˈ" || s[k] === "ˌ") return true;
      if (V.includes(s[k]) || s[k] === " ") return false;
    }
    return !/[ˈˌ]/.test(s) || false;
  };
  s = s.replace(/i(?!ː)/g, (m, off) => (stressed(off) ? "iː" : "i"));
  s = s.replace(/([ˈˌ][dn])u(?!ː)/g, "$1juː").replace(/u(?!ː)/g, "uː");
  s = s.replace(new RegExp(`r(?![${V}ː])`, "g"), "");
  return s;
}

function wordIpa(word, usWord) {
  const lw = word.toLowerCase();
  if (MANUAL[lw]) return { ipa: MANUAL[lw], src: "manual" };
  const clean = lw.replace(/[.,!?]/g, "");
  if (dict.has(clean)) return { ipa: fromBritfone(dict.get(clean)), src: "britfone" };
  // từ ghép có gạch nối: ghép từng phần
  if (clean.includes("-")) {
    const parts = clean.split("-").map((p) => dict.get(p));
    if (parts.every(Boolean)) {
      const ipa = parts.map((p, k) => fromBritfone(p, { monoNoStress: false }).replace(k > 0 ? /ˈ/g : /$^/, "ˌ")).join("");
      return { ipa, src: "britfone" };
    }
  }
  if (usWord) return { ipa: fromUs(usWord, clean), src: "us" };
  return { ipa: "", src: "none" };
}

// ── Sinh ──────────────────────────────────────────────────────────────────────
const words = JSON.parse(readFileSync(wordsPath, "utf8"));
const out = {};
const stat = { britfone: 0, us: 0, manual: 0, none: 0, renamed: 0 };
const guessed = [];

for (const w of words) {
  const key = w.en.toLowerCase();
  let ukEn = UK_WORD[key];
  if (ukEn && ONLY_POS[key] && !ONLY_POS[key].test(w.pos ?? "")) ukEn = undefined;
  const spelled = w.spell && w.spell !== w.en ? w.spell : undefined;
  const phrase = ukEn ?? spelled ?? w.en;
  const toks = phrase.split(/\s+/);
  const usToks = (w.ipa ?? "").split(/\s+/);
  const usAligned = !ukEn && usToks.length === toks.length;
  let srcWorst = "britfone";
  const ipas = toks.map((t, k) => {
    const us = usAligned ? usToks[k] : toks.length === 1 && !ukEn ? w.ipa : undefined;
    if (toks.length > 1) {
      const lt = t.toLowerCase();
      const unstressed = usAligned ? !/[ˈˌ]/.test(us) : lt in WEAK;
      if (unstressed && WEAK[lt]) return WEAK[lt];
      const r = wordIpa(t, us);
      if (r.src !== "britfone") srcWorst = r.src;
      let ipa = r.ipa;
      if (!/[ˈˌ]/.test(ipa) && !unstressed) ipa = (usAligned && us.startsWith("ˌ") ? "ˌ" : "ˈ") + ipa;
      if (unstressed) ipa = ipa.replace(/[ˈˌ]/g, "");
      return ipa;
    }
    const r = wordIpa(t, us);
    if (r.src !== "britfone") srcWorst = r.src;
    return r.ipa;
  });
  const ipa = ipas.join(" ").trim();
  stat[srcWorst]++;
  if (srcWorst === "none") guessed.push(`KHÔNG CÓ: ${w.en}`);
  if (srcWorst === "us") guessed.push(`${w.en}  /${w.ipa}/ → /${ipa}/`);
  const entry = {};
  if (ipa) entry.ipa = ipa;
  if (ukEn || spelled) {
    entry.en = ukEn ?? spelled;
    stat.renamed++;
  }
  if (Object.keys(entry).length) out[key] = entry;
}

const lines = Object.entries(out)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
writeFileSync(
  new URL("../src/content/vocab-uk-words.ts", import.meta.url),
  `/**
 * Sinh bằng scripts/gen-uk.mjs — từ tiếng Anh (chữ thường) → phiên âm Anh-Anh và từ Anh-Anh nếu khác.
 * Phiên âm dựa trên từ điển Britfone (MIT, © 2017 Jose Llarena), https://github.com/JoseLlarena/Britfone
 * Từ Britfone không có thì đoán từ phiên âm Anh-Mỹ. Sửa từng từ ở Quản lý → Từ vựng.
 */
export const UK_WORDS: Record<string, { ipa?: string; en?: string }> = {
${lines.join("\n")}
};
`,
);
console.log(stat);
console.log(`Đoán từ phiên âm Mỹ (${guessed.length}):\n` + guessed.join("\n"));
