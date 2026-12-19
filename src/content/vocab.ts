/**
 * Khu người lớn: kiểu dữ liệu và nội dung mặc định (cấp độ, 44 âm IPA giọng Anh-Mỹ, cặp từ dễ nhầm).
 * Nội dung được chép vào cơ sở dữ liệu theo từng "gói" (VOCAB_PACKS), mỗi gói một lần.
 * Sau đó sửa ở Quản lý → Từ vựng. Thêm nội dung mới: thêm gói mới vào cuối VOCAB_PACKS.
 */
import { A1_BASIC_FILLED, A1_NEW_TOPICS } from "./vocab-a1";
import { A1_MORE_TOPICS } from "./vocab-a1-more";
import { A2_MORE_TOPICS } from "./vocab-a2-more";
import { B1_MORE_TOPICS } from "./vocab-b1-more";
import { B2_MORE_TOPICS } from "./vocab-b2-more";
import { C1_MORE_TOPICS } from "./vocab-c1-more";
import { A2_TOPICS } from "./vocab-a2";
import { B1_TOPICS } from "./vocab-b1";
import { B2_TOPICS } from "./vocab-b2";
import { BASIC_TOPICS } from "./vocab-basic";
import { C1_TOPICS } from "./vocab-c1";
import { IPA_DETAILS, MORE_PAIRS } from "./vocab-ipa";

/** Ngôn ngữ giải thích: tiếng Việt, tiếng Nhật, hay cả hai (mặc định) */
export type Explain = "both" | "vi" | "ja";
export const EXPLAIN_OPTIONS: { v: Explain; label: string }[] = [
  { v: "both", label: "Tiếng Việt + 日本語" },
  { v: "vi", label: "Tiếng Việt" },
  { v: "ja", label: "日本語" },
];
export const showVi = (e: Explain) => e !== "ja";
export const showJa = (e: Explain) => e !== "vi";

export type VocabWord = {
  id: string;
  en: string;
  /** phiên âm Anh-Mỹ, không có dấu / / */
  ipa?: string;
  /** từ hoặc cách viết Anh-Anh nếu khác (flat, colour); trống = giống en */
  enUk?: string;
  /** phiên âm Anh-Anh */
  ipaUk?: string;
  /** loại từ: n, v, adj, adv, phr v, idiom… */
  pos?: string;
  vi: string;
  ja: string;
  emoji?: string;
  example?: string;
  exampleVi?: string;
  exampleJa?: string;
  hidden?: boolean;
};

export type VocabTopic = {
  id: string;
  levelId: string;
  title: { en: string; vi: string; ja: string };
  emoji: string;
  hidden?: boolean;
  words: VocabWord[];
};

export type VocabLevel = {
  id: string;
  /** A1, A2, B1… */
  code: string;
  name: { vi: string; ja: string };
  hidden?: boolean;
  topics: VocabTopic[];
};

export type IpaKind = "vowel" | "diphthong" | "consonant";
export const IPA_KIND_LABEL: Record<IpaKind, { vi: string; ja: string; en: string }> = {
  vowel: { vi: "Nguyên âm đơn", ja: "短母音・長母音", en: "Vowels" },
  diphthong: { vi: "Nguyên âm đôi", ja: "二重母音", en: "Diphthongs" },
  consonant: { vi: "Phụ âm", ja: "子音", en: "Consonants" },
};

export type IpaExample = { en: string; ipa: string; ipaUk?: string };

export type IpaSound = {
  id: string;
  symbol: string;
  /** ký hiệu Anh-Anh nếu khác (i → iː) */
  symbolUk?: string;
  /** "" = cả hai giọng, "us" = chỉ Anh-Mỹ (ɚ), "uk" = chỉ Anh-Anh (ɒ) */
  accent?: "" | "us" | "uk";
  kind: IpaKind;
  /** cách đặt miệng, lưỡi */
  howtoVi?: string;
  howtoJa?: string;
  /** lỗi hay gặp của người Việt (viết tiếng Việt) */
  noteVi?: string;
  /** lỗi hay gặp của người Nhật (viết tiếng Nhật) */
  noteJa?: string;
  examples: IpaExample[];
  hidden?: boolean;
};

export type IpaPair = {
  id: string;
  a: string;
  aIpa: string;
  b: string;
  bIpa: string;
  /** hai âm được so sánh, ví dụ "ɪ / i" */
  sounds: string;
  hidden?: boolean;
};

export const DEFAULT_LEVELS: Omit<VocabLevel, "topics">[] = [
  { id: "a1", code: "A1", name: { vi: "Sơ cấp: từ thông dụng hằng ngày", ja: "入門：日常の基本語" } },
  { id: "a2", code: "A2", name: { vi: "Sơ cấp 2", ja: "初級" } },
  { id: "b1", code: "B1", name: { vi: "Trung cấp", ja: "中級" } },
  { id: "b2", code: "B2", name: { vi: "Trung cao cấp: cụm động từ, thành ngữ, công việc", ja: "中上級：句動詞・イディオム・ビジネス" } },
  { id: "c1", code: "C1", name: { vi: "Cao cấp", ja: "上級" } },
];

const ex = (s: string): IpaExample[] =>
  s.split(",").map((x) => {
    const [en, ipa] = x.trim().split(" ");
    return { en, ipa };
  });

const snd = (id: string, symbol: string, kind: IpaKind, examples: string): IpaSound => ({ id, symbol, kind, examples: ex(examples) });

/** 44 âm, ký hiệu theo giọng Anh-Mỹ (12 nguyên âm đơn, 8 nguyên âm đôi và âm có r, 24 phụ âm) */
export const DEFAULT_IPA: IpaSound[] = [
  snd("i", "i", "vowel", "see si, sheep ʃip"),
  snd("ih", "ɪ", "vowel", "sit sɪt, ship ʃɪp"),
  snd("eh", "ɛ", "vowel", "bed bɛd, ten tɛn"),
  snd("ae", "æ", "vowel", "cat kæt, apple ˈæpəl"),
  snd("ah", "ɑ", "vowel", "hot hɑt, father ˈfɑðɚ"),
  snd("aw", "ɔ", "vowel", "law lɔ, thought θɔt"),
  snd("uh", "ʊ", "vowel", "book bʊk, put pʊt"),
  snd("u", "u", "vowel", "food fud, blue blu"),
  snd("schwa-stressed", "ʌ", "vowel", "cup kʌp, sun sʌn"),
  snd("schwa", "ə", "vowel", "about əˈbaʊt, banana bəˈnænə"),
  snd("er-stressed", "ɝ", "vowel", "bird bɝd, work wɝk"),
  snd("er", "ɚ", "vowel", "teacher ˈtitʃɚ, water ˈwɑtɚ"),
  snd("ey", "eɪ", "diphthong", "day deɪ, cake keɪk"),
  snd("ay", "aɪ", "diphthong", "my maɪ, time taɪm"),
  snd("oy", "ɔɪ", "diphthong", "boy bɔɪ, coin kɔɪn"),
  snd("ow", "oʊ", "diphthong", "go goʊ, home hoʊm"),
  snd("aw-diph", "aʊ", "diphthong", "now naʊ, house haʊs"),
  snd("ir", "ɪr", "diphthong", "near nɪr, ear ɪr"),
  snd("air", "ɛr", "diphthong", "hair hɛr, care kɛr"),
  snd("ur", "ʊr", "diphthong", "tour tʊr, pure pjʊr"),
  snd("p", "p", "consonant", "pen pɛn, cup kʌp"),
  snd("b", "b", "consonant", "bag bæg, job dʒɑb"),
  snd("t", "t", "consonant", "top tɑp, cat kæt"),
  snd("d", "d", "consonant", "dog dɔg, bed bɛd"),
  snd("k", "k", "consonant", "key ki, book bʊk"),
  snd("g", "g", "consonant", "go goʊ, bag bæg"),
  snd("f", "f", "consonant", "fish fɪʃ, coffee ˈkɔfi"),
  snd("v", "v", "consonant", "van væn, five faɪv"),
  snd("th", "θ", "consonant", "think θɪŋk, bath bæθ"),
  snd("dh", "ð", "consonant", "this ðɪs, mother ˈmʌðɚ"),
  snd("s", "s", "consonant", "sun sʌn, bus bʌs"),
  snd("z", "z", "consonant", "zoo zu, nose noʊz"),
  snd("sh", "ʃ", "consonant", "she ʃi, fish fɪʃ"),
  snd("zh", "ʒ", "consonant", "vision ˈvɪʒən, usually ˈjuʒuəli"),
  snd("h", "h", "consonant", "hat hæt, hello həˈloʊ"),
  snd("ch", "tʃ", "consonant", "chair tʃɛr, watch wɑtʃ"),
  snd("j-dg", "dʒ", "consonant", "jump dʒʌmp, page peɪdʒ"),
  snd("m", "m", "consonant", "man mæn, time taɪm"),
  snd("n", "n", "consonant", "no noʊ, sun sʌn"),
  snd("ng", "ŋ", "consonant", "sing sɪŋ, long lɔŋ"),
  snd("l", "l", "consonant", "leg lɛg, ball bɔl"),
  snd("r", "r", "consonant", "red rɛd, sorry ˈsɑri"),
  snd("w", "w", "consonant", "we wi, window ˈwɪndoʊ"),
  snd("y", "j", "consonant", "yes jɛs, you ju"),
];

const pair = (a: string, aIpa: string, b: string, bIpa: string, sounds: string): IpaPair => ({
  id: `${a}-${b}`.toLowerCase(),
  a,
  aIpa,
  b,
  bIpa,
  sounds,
});

/** Một số cặp từ dễ nhầm để bắt đầu (gói nội dung sau sẽ thêm) */
export const DEFAULT_PAIRS: IpaPair[] = [
  pair("ship", "ʃɪp", "sheep", "ʃip", "ɪ / i"),
  pair("live", "lɪv", "leave", "liv", "ɪ / i"),
  pair("bat", "bæt", "bet", "bɛt", "æ / ɛ"),
  pair("cap", "kæp", "cup", "kʌp", "æ / ʌ"),
  pair("full", "fʊl", "fool", "ful", "ʊ / u"),
  pair("light", "laɪt", "right", "raɪt", "l / r"),
  pair("berry", "ˈbɛri", "very", "ˈvɛri", "b / v"),
  pair("sink", "sɪŋk", "think", "θɪŋk", "s / θ"),
];

export type VocabPack = {
  id: string;
  levels?: Omit<VocabLevel, "topics">[];
  topics?: VocabTopic[];
  ipa?: IpaSound[];
  pairs?: IpaPair[];
  /** đã có mục cùng id: điền vào những ô đang trống (không ghi đè chỗ đã sửa) */
  fillEmpty?: boolean;
};

export const VOCAB_PACKS: VocabPack[] = [
  { id: "base-2026-12", levels: DEFAULT_LEVELS, topics: BASIC_TOPICS, ipa: DEFAULT_IPA, pairs: DEFAULT_PAIRS },
  // Đợt C: phiên âm, bản dịch câu ví dụ cho từ cũ; ~200 từ A1 mới; B2, C1; hướng dẫn 44 âm; thêm cặp từ.
  // fillEmpty: chỉ điền ô còn trống, không ghi đè chỗ đã sửa trên trang.
  {
    id: "content-2026-12",
    topics: [...A1_BASIC_FILLED, ...A1_NEW_TOPICS, ...B2_TOPICS, ...C1_TOPICS],
    ipa: DEFAULT_IPA.map((s) => {
      const d = IPA_DETAILS[s.id];
      return d ? { ...s, howtoVi: d[0], howtoJa: d[1], noteVi: d[2], noteJa: d[3] } : s;
    }),
    pairs: MORE_PAIRS,
    fillEmpty: true,
  },
  // Đợt E: 150 từ A2, 150 từ B1
  { id: "content-a2b1-2026-12", topics: [...A2_TOPICS, ...B1_TOPICS], fillEmpty: true },
  // Đợt F: bổ sung từ vựng theo từng cấp
  { id: "more-a1-2026-12", topics: A1_MORE_TOPICS, fillEmpty: true },
  { id: "more-a2-2026-12", topics: A2_MORE_TOPICS, fillEmpty: true },
  { id: "more-b1-2026-12", topics: B1_MORE_TOPICS, fillEmpty: true },
  { id: "more-b2-2026-12", topics: B2_MORE_TOPICS, fillEmpty: true },
  { id: "more-c1-2026-12", topics: C1_MORE_TOPICS, fillEmpty: true },
];

/** So sánh câu gõ lại: bỏ hoa/thường, dấu câu, khoảng trắng thừa */
export function sameAnswer(a: string, b: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9' -]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  return norm(a) !== "" && norm(a) === norm(b);
}
