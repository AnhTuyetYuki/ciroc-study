/**
 * Anh-Anh và Anh-Mỹ ở khu người lớn.
 * Mỗi tài khoản chọn: cả hai (mặc định, Anh-Anh đứng trước), chỉ Anh-Anh, hoặc chỉ Anh-Mỹ.
 */

export type Accent = "both" | "uk" | "us";
export type Variety = "uk" | "us";

export const ACCENT_OPTIONS: { v: Accent; label: string; short: string }[] = [
  { v: "both", label: "Anh-Anh và Anh-Mỹ (Anh-Anh trước)", short: "UK + US" },
  { v: "uk", label: "Chỉ Anh-Anh", short: "UK" },
  { v: "us", label: "Chỉ Anh-Mỹ", short: "US" },
];

export const VARIETY_LABEL: Record<Variety, string> = { uk: "Anh-Anh", us: "Anh-Mỹ" };

export function parseAccent(v: unknown): Accent {
  return v === "uk" || v === "us" ? v : "both";
}

/** Giọng chính (đọc câu, bài đọc, bài tập): Anh-Anh, trừ khi chọn chỉ Anh-Mỹ */
export function primaryOf(a: Accent): Variety {
  return a === "us" ? "us" : "uk";
}

/** Các giọng được hiện, theo thứ tự */
export function varietiesOf(a: Accent): Variety[] {
  return a === "both" ? ["uk", "us"] : [primaryOf(a)];
}

type WordLike = { en: string; enUk?: string; ipa?: string; ipaUk?: string; example?: string };

/** Từ theo giọng (Anh-Anh: dùng en_uk nếu có) */
export function wordFor(w: WordLike, v: Variety): string {
  return v === "uk" ? w.enUk?.trim() || w.en : w.en;
}

export function ipaFor(w: WordLike, v: Variety): string {
  return (v === "uk" ? w.ipaUk?.trim() || w.ipa : w.ipa) ?? "";
}

/** Câu ví dụ theo giọng (Anh-Anh: đổi cách viết, ví dụ color → colour) */
export function exampleFor(w: WordLike, v: Variety): string {
  return v === "uk" ? ukSpell(w.example ?? "") : (w.example ?? "");
}

// ── Cách viết Anh-Anh ────────────────────────────────────────────────────────

/** Gốc -ize → -ise (cách viết phổ biến ở Anh) */
const IZE = [
  "organiz", "realiz", "apologiz", "recogniz", "prioritiz", "criticiz", "emphasiz", "summariz", "specializ", "memoriz",
  "minimiz", "maximiz", "customiz", "finaliz", "normaliz", "optimiz", "personaliz", "standardiz", "sympathiz", "utiliz",
  "visualiz", "authoriz", "categoriz", "characteriz", "civiliz", "familiariz", "fertiliz", "generaliz", "harmoniz", "hospitaliz",
  "immuniz", "jeopardiz", "legaliz", "mobiliz", "moderniz", "neutraliz", "penaliz", "polariz", "privatiz", "publiciz",
  "revolutioniz", "socializ", "stabiliz", "steriliz", "stigmatiz", "subsidiz", "symboliz", "theoriz", "traumatiz",
  "monopoliz", "capitaliz", "centraliz", "decentraliz", "digitaliz", "globaliz", "industrializ", "marginaliz", "rationaliz", "scrutiniz",
  "agoniz", "coloniz", "antagoniz", "baptiz", "patroniz", "energiz", "equaliz", "fantasiz", "mesmeriz", "terroriz",
];

const BASE: Record<string, string> = {
  color: "colour", colors: "colours", colored: "coloured", colorful: "colourful",
  favorite: "favourite", favorites: "favourites", flavor: "flavour", flavors: "flavours",
  neighbor: "neighbour", neighbors: "neighbours", neighborhood: "neighbourhood", neighborhoods: "neighbourhoods",
  behavior: "behaviour", behaviors: "behaviours", honor: "honour", honors: "honours", humor: "humour",
  labor: "labour", rumor: "rumour", rumors: "rumours", harbor: "harbour", tumor: "tumour", odor: "odour",
  vapor: "vapour", endeavor: "endeavour", armor: "armour", savior: "saviour", parlor: "parlour", vigor: "vigour",
  center: "centre", centers: "centres", centered: "centred", theater: "theatre", theaters: "theatres",
  liter: "litre", liters: "litres", fiber: "fibre", kilometer: "kilometre", kilometers: "kilometres",
  centimeter: "centimetre", centimeters: "centimetres", millimeter: "millimetre", millimeters: "millimetres",
  analyze: "analyse", analyzed: "analysed", analyzing: "analysing", paralyze: "paralyse", paralyzed: "paralysed",
  catalog: "catalogue", dialog: "dialogue", defense: "defence", offense: "offence", pretense: "pretence",
  traveled: "travelled", traveling: "travelling", traveler: "traveller", travelers: "travellers",
  canceled: "cancelled", canceling: "cancelling", labeled: "labelled", labeling: "labelling",
  modeling: "modelling", fueled: "fuelled", counselor: "counsellor", counselors: "counsellors", counseling: "counselling",
  jewelry: "jewellery", gray: "grey", mom: "mum", moms: "mums", mommy: "mummy",
  aluminum: "aluminium", pajamas: "pyjamas", mold: "mould", moldy: "mouldy", skeptical: "sceptical",
  airplane: "aeroplane", airplanes: "aeroplanes", cozy: "cosy", mustache: "moustache", donut: "doughnut", donuts: "doughnuts",
  plow: "plough", enroll: "enrol", fulfill: "fulfil", skillful: "skilful", willful: "wilful", aging: "ageing",
  pediatrician: "paediatrician", pediatric: "paediatric", anesthesia: "anaesthesia", diarrhea: "diarrhoea",
  maneuver: "manoeuvre", leukemia: "leukaemia", encyclopedia: "encyclopaedia", cookbook: "cookery book",
  practicing: "practising", tire: "tyre", tires: "tyres", curb: "kerb", check: "check", math: "maths",
  program: "programme", programs: "programmes", license: "licence", woolen: "woollen", pacifier: "dummy",
};

const MAP: Map<string, string> = (() => {
  const m = new Map(Object.entries(BASE).filter(([a, b]) => a !== b));
  // "check", "tire", "program", "license", "pacifier": nghĩa khác nhau tùy câu, không tự đổi trong câu
  for (const k of ["check", "tire", "tires", "curb", "program", "programs", "license", "pacifier", "cookbook"]) m.delete(k);
  for (const s of IZE) {
    const uk = s.slice(0, -1) + "s";
    for (const end of ["e", "ed", "es", "ing", "ation", "ations", "er", "ers"]) m.set(s + end, uk + end);
  }
  return m;
})();

const RE = new RegExp(`\\b(${[...MAP.keys()].sort((a, b) => b.length - a.length).join("|")})\\b`, "gi");

/** Đổi cách viết Mỹ → Anh trong một câu (giữ chữ hoa đầu từ) */
export function ukSpell(text: string): string {
  if (!text) return text;
  return text.replace(RE, (m) => {
    const uk = MAP.get(m.toLowerCase());
    if (!uk) return m;
    if (m === m.toUpperCase() && m.length > 1) return uk.toUpperCase();
    return m[0] === m[0].toUpperCase() ? uk[0].toUpperCase() + uk.slice(1) : uk;
  });
}

type SoundLike = { symbol: string; symbolUk?: string; accent?: "" | "us" | "uk" };

/** Ký hiệu IPA của một âm theo giọng (Anh-Anh có thể khác, ví dụ /oʊ/ → /əʊ/) */
export function symbolFor(s: SoundLike, v: Variety): string {
  return (v === "uk" && s.symbolUk?.trim()) || s.symbol;
}

/** Âm chỉ có ở một giọng (ví dụ /ɒ/ chỉ Anh-Anh) thì ẩn khi người học không chọn giọng đó */
export function soundShown(s: SoundLike, varieties: Variety[]): boolean {
  return !s.accent || varieties.includes(s.accent);
}
