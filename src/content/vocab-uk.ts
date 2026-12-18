/**
 * Phần Anh-Anh của nội dung mặc định (chép vào cơ sở dữ liệu một lần, chỉ điền ô còn trống).
 * - words: theo chữ tiếng Anh (chữ thường) → phiên âm Anh-Anh và từ/cách viết Anh-Anh nếu khác.
 *   Phiên âm dựa trên từ điển Britfone (MIT, © Jose Llarena), đổi sang ký hiệu quen dùng (ʌ, eə, e…).
 * - ipa: ký hiệu Anh-Anh của 44 âm, âm chỉ có ở một giọng, phiên âm Anh-Anh của từ ví dụ.
 */
import type { IpaSound } from "./vocab";
import { UK_WORDS } from "./vocab-uk-words";

export type UkPack = {
  id: string;
  words: Record<string, { ipa?: string; en?: string }>;
  ipa: (Partial<IpaSound> & { id: string })[];
};

const ex = (s: string) =>
  s.split(",").map((x) => {
    const [en, ipaUk] = x.trim().split(" ");
    return { en, ipa: "", ipaUk };
  });

const u = (id: string, symbolUk: string, examples: string, accent: "" | "us" | "uk" = "") => ({ id, symbolUk, accent, examples: ex(examples) });

export const UK_IPA: UkPack["ipa"] = [
  u("i", "iː", "see siː, sheep ʃiːp"),
  u("ih", "", "sit sɪt, ship ʃɪp"),
  u("eh", "e", "bed bed, ten ten"),
  u("ae", "", "cat kæt, apple ˈæpl"),
  u("ah", "ɑː", "hot hɒt, father ˈfɑːðə"),
  u("aw", "ɔː", "law lɔː, thought θɔːt"),
  u("uh", "", "book bʊk, put pʊt"),
  u("u", "uː", "food fuːd, blue bluː"),
  u("schwa-stressed", "", "cup kʌp, sun sʌn"),
  u("schwa", "", "about əˈbaʊt, banana bəˈnɑːnə"),
  u("er-stressed", "ɜː", "bird bɜːd, work wɜːk"),
  u("er", "", "teacher ˈtiːtʃə, water ˈwɔːtə", "us"),
  u("ey", "", "day deɪ, cake keɪk"),
  u("ay", "", "my maɪ, time taɪm"),
  u("oy", "", "boy bɔɪ, coin kɔɪn"),
  u("ow", "əʊ", "go gəʊ, home həʊm"),
  u("aw-diph", "", "now naʊ, house haʊs"),
  u("ir", "ɪə", "near nɪə, ear ɪə"),
  u("air", "eə", "hair heə, care keə"),
  u("ur", "ʊə", "tour tʊə, pure pjʊə"),
  u("p", "", "pen pen, cup kʌp"),
  u("b", "", "bag bæg, job dʒɒb"),
  u("t", "", "top tɒp, cat kæt"),
  u("d", "", "dog dɒg, bed bed"),
  u("k", "", "key kiː, book bʊk"),
  u("g", "", "go gəʊ, bag bæg"),
  u("f", "", "fish fɪʃ, coffee ˈkɒfi"),
  u("v", "", "van væn, five faɪv"),
  u("th", "", "think θɪŋk, bath bɑːθ"),
  u("dh", "", "this ðɪs, mother ˈmʌðə"),
  u("s", "", "sun sʌn, bus bʌs"),
  u("z", "", "zoo zuː, nose nəʊz"),
  u("sh", "", "she ʃiː, fish fɪʃ"),
  u("zh", "", "vision ˈvɪʒn, usually ˈjuːʒuəli"),
  u("h", "", "hat hæt, hello həˈləʊ"),
  u("ch", "", "chair tʃeə, watch wɒtʃ"),
  u("j-dg", "", "jump dʒʌmp, page peɪdʒ"),
  u("m", "", "man mæn, time taɪm"),
  u("n", "", "no nəʊ, sun sʌn"),
  u("ng", "", "sing sɪŋ, long lɒŋ"),
  u("l", "", "leg leg, ball bɔːl"),
  u("r", "", "red red, sorry ˈsɒri"),
  u("w", "", "we wiː, window ˈwɪndəʊ"),
  u("y", "", "yes jes, you juː"),
  {
    id: "o-short",
    symbol: "ɒ",
    symbolUk: "ɒ",
    accent: "uk",
    kind: "vowel",
    howtoVi:
      "Âm o ngắn của giọng Anh: tròn môi vừa phải, hạ lưỡi và hàm xuống, đọc ngắn và dứt khoát, gần chữ \"o\" trong \"có\" nhưng mở miệng rộng hơn. Giọng Mỹ không có âm này: hot đọc /hɑt/ (gần \"hát\"), còn giọng Anh đọc /hɒt/.",
    howtoJa:
      "イギリス英語の短い「オ」。唇を軽く丸め、あごを下げて舌を低くし、短く「オ」と言います。アメリカ英語にはない音で、hot はアメリカ英語では /hɑt/（「ハット」に近い）、イギリス英語では /hɒt/ です。",
    noteVi: "Người Việt dễ đọc thành \"ô\" (môi chụm quá). Giữ miệng mở rộng và đọc thật ngắn.",
    noteJa: "日本語の「オ」より口を大きく開けます。長く伸ばすと /ɔː/ になるので短く。",
    examples: [
      { en: "hot", ipa: "", ipaUk: "hɒt" },
      { en: "dog", ipa: "", ipaUk: "dɒg" },
      { en: "box", ipa: "", ipaUk: "bɒks" },
    ],
  },
];

export const UK_PACKS: UkPack[] = [{ id: "uk-2026-12", words: UK_WORDS, ipa: UK_IPA }];
