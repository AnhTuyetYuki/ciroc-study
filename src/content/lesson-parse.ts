/**
 * Ngữ pháp và đọc hiểu: kiểu dữ liệu và cách đọc các ô nhập dạng "mỗi dòng một mục".
 * Dùng chung cho trang học (trình duyệt) và trang quản lý / server.
 */

export type Title3 = { en: string; vi: string; ja: string };

export type GrammarLesson = {
  id: string;
  levelId: string;
  title: Title3;
  /** Công thức, mỗi dòng một công thức. Ví dụ: S + am/is/are + … */
  structure: string;
  explainVi: string;
  explainJa: string;
  /** Mỗi dòng: câu tiếng Anh | dịch Việt | dịch Nhật */
  examples: string;
  mistakesVi: string;
  mistakesJa: string;
  /** Bài tập, xem parseExercises */
  exercises: string;
  hidden?: boolean;
};

export type Reading = {
  id: string;
  levelId: string;
  title: Title3;
  emoji: string;
  /** Bài đọc tiếng Anh; dòng trống ngăn cách đoạn */
  body: string;
  /** Bản dịch, dòng trống ngăn cách đoạn (khớp với từng đoạn của bài) */
  translationVi: string;
  translationJa: string;
  /** Mỗi dòng: từ hoặc cụm từ | nghĩa Việt | nghĩa Nhật */
  glossary: string;
  noteVi: string;
  noteJa: string;
  /** id bài ngữ pháp liên quan, cách nhau bằng dấu phẩy */
  grammarIds: string;
  /** Câu hỏi, cùng cách viết với bài tập ngữ pháp */
  questions: string;
  hidden?: boolean;
};

// ── Câu ví dụ, chú giải ──────────────────────────────────────────────────────

export type Example = { en: string; vi: string; ja: string };

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

export function parseExamples(text: string): Example[] {
  return lines(text).map((l) => {
    const [en = "", vi = "", ja = ""] = l.split("|").map((x) => x.trim());
    return { en, vi, ja };
  });
}

export type GlossaryItem = { term: string; vi: string; ja: string };

export function parseGlossary(text: string): GlossaryItem[] {
  return lines(text)
    .map((l) => {
      const [term = "", vi = "", ja = ""] = l.split("|").map((x) => x.trim());
      return { term, vi, ja };
    })
    .filter((g) => g.term);
}

// ── Bài tập ──────────────────────────────────────────────────────────────────

export type ExerciseKind = "choice" | "fill" | "order" | "listen";

export type Exercise = {
  kind: ExerciseKind;
  /** Đề bài (choice, fill); câu đúng (order) */
  prompt: string;
  /** choice/listen: đáp án đúng ở đầu; fill/order: mọi cách viết được chấp nhận */
  answers: string[];
  /** Giải thích sau khi trả lời */
  explainVi: string;
  explainJa: string;
};

const deaccent = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();

const PREFIX: Record<string, ExerciseKind> = {
  chon: "choice",
  choice: "choice",
  dien: "fill",
  fill: "fill",
  xep: "order",
  order: "order",
  nghe: "listen",
  listen: "listen",
};

export const EXERCISE_HELP = `Mỗi dòng một câu. Đáp án đúng viết đầu tiên, trang tự xáo thứ tự.
chọn: She ___ a teacher. | is | am | are     (chọn đáp án; không ghi "chọn:" cũng được)
điền: I ___ (be) tired. | am | 'm            (điền chỗ trống; mọi cách viết được chấp nhận)
xếp: Where do you live?                       (sắp xếp lại các từ thành câu)
nghe: She is a teacher. | He is a teacher. | She was a teacher.   (nghe câu đầu tiên rồi chọn)
Thêm giải thích ở cuối dòng sau " // ":  … | are // Giải thích tiếng Việt | 日本語の説明
Dòng bắt đầu bằng # được bỏ qua.`;

/** Hướng dẫn nhập bài tập cho trang Quản lý bằng tiếng Nhật / tiếng Anh (từ khóa chọn: điền: xếp: nghe: giữ nguyên) */
export const EXERCISE_HELP_JA = `1行に1問。正解を最初に書きます（表示順は自動で入れ替わります）。
chọn: She ___ a teacher. | is | am | are     （選択問題。「chọn:」は省略可）
điền: I ___ (be) tired. | am | 'm            （穴埋め。どの書き方も正解）
xếp: Where do you live?                       （並べ替え）
nghe: She is a teacher. | He is a teacher. | She was a teacher.   （最初の文を聞いて選ぶ）
解説は行末の " // " の後に：… | are // ベトナム語の説明 | 日本語の説明
# で始まる行は無視されます。`;

export const EXERCISE_HELP_EN = `One question per line. Write the correct answer first; the page shuffles the order.
chọn: She ___ a teacher. | is | am | are     (multiple choice; "chọn:" is optional)
điền: I ___ (be) tired. | am | 'm            (fill in the blank; every listed spelling is accepted)
xếp: Where do you live?                       (put the words in order)
nghe: She is a teacher. | He is a teacher. | She was a teacher.   (listen to the first sentence, then choose)
Add an explanation after " // " at the end:  … | are // Vietnamese explanation | Japanese explanation
Lines starting with # are skipped.`;

/** Đọc bài tập. Lỗi: trả về chuỗi mô tả dòng sai (để trang quản lý báo). */
export function parseExercises(text: string): Exercise[] | string {
  const out: Exercise[] = [];
  for (const raw of lines(text)) {
    const [main, expl = ""] = raw.split(" // ");
    const [eVi = "", eJa = ""] = expl.split("|").map((x) => x.trim());
    let kind: ExerciseKind = "choice";
    let rest = main.trim();
    const m = /^([^\s:|]{3,8})\s*:\s*/.exec(rest);
    if (m && PREFIX[deaccent(m[1])]) {
      kind = PREFIX[deaccent(m[1])];
      rest = rest.slice(m[0].length);
    }
    const parts = rest.split("|").map((x) => x.trim()).filter(Boolean);
    const bad = (why: string) => `Dòng “${raw.slice(0, 60)}”: ${why}`;
    if (kind === "order") {
      if (!parts[0] || parts[0].split(/\s+/).length < 2) return bad("câu cần sắp xếp phải có ít nhất 2 từ.");
      out.push({ kind, prompt: parts[0], answers: parts, explainVi: eVi, explainJa: eJa });
    } else if (kind === "fill") {
      if (parts.length < 2) return bad("viết theo dạng  điền: câu có ___ | đáp án");
      if (!/_{2,}/.test(parts[0])) return bad("câu điền phải có chỗ trống ___");
      out.push({ kind, prompt: parts[0], answers: parts.slice(1), explainVi: eVi, explainJa: eJa });
    } else if (kind === "listen") {
      if (parts.length < 3) return bad("cần câu đúng và ít nhất 2 câu sai:  nghe: đúng | sai | sai");
      out.push({ kind, prompt: "", answers: parts, explainVi: eVi, explainJa: eJa });
    } else {
      if (parts.length < 3) return bad("cần đề bài, đáp án đúng và ít nhất 1 đáp án sai:  đề | đúng | sai");
      out.push({ kind, prompt: parts[0], answers: parts.slice(1), explainVi: eVi, explainJa: eJa });
    }
  }
  return out;
}

/** Bài tập đã kiểm tra lúc lưu; khi đọc ra thì bỏ qua lỗi */
export function exercisesOf(text: string): Exercise[] {
  const r = parseExercises(text);
  return typeof r === "string" ? [] : r;
}

/** Câu tiếng Anh đọc to sau khi trả lời (và cho dạng nghe), null nếu không đọc */
export function spokenText(e: Exercise): string | null {
  if (e.kind === "order" || e.kind === "listen") return e.answers[0];
  if (/_{2,}/.test(e.prompt)) {
    const answer = e.answers[0].replace(/\s*\(.*?\)\s*/g, " ").trim();
    return e.prompt
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/_{2,}/, answer)
      .replace(/\s+([.,!?])/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  return null;
}

/** So đáp án gõ tay: không phân biệt hoa thường, dấu nháy, khoảng trắng, dấu chấm cuối */
export function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.!?]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Các từ của câu sắp xếp (dấu câu cuối giữ riêng) */
export function orderTokens(sentence: string): { words: string[]; end: string } {
  const m = /^(.*?)([.!?]*)$/.exec(sentence.trim())!;
  return { words: m[1].split(/\s+/).filter(Boolean), end: m[2] };
}

// ── Bài đọc ─────────────────────────────────────────────────────────────────

export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

/** Tách câu (giữ dấu câu và dấu ngoặc kép đi kèm) */
export function splitSentences(paragraph: string): string[] {
  const out: string[] = [];
  const re = /[^.!?]+(?:[.!?]+["”’)]*|$)/g;
  let buf = "";
  for (const m of paragraph.match(re) ?? []) {
    buf += m;
    const t = buf.trim();
    // Không tách sau Mr. Mrs. Dr. St. và số thập phân
    if (/\b(Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e)\.$/i.test(t) || /\d\.$/.test(t)) continue;
    if (t) out.push(t);
    buf = "";
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

export type Token = { text: string; word: boolean; start: number };

/** Tách câu thành từ (để chạm xem nghĩa, tô sáng theo giọng đọc) */
export function tokenize(sentence: string): Token[] {
  const out: Token[] = [];
  const re = /([A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z]|\d[\d,.:]*)|([^A-Za-z\d]+)/g;
  for (let m; (m = re.exec(sentence)); ) out.push({ text: m[0], word: !!m[1], start: m.index });
  return out;
}

/** Các dạng gốc có thể của một từ (books → book, studied → study, making → make…) */
export function lookupKeys(word: string): string[] {
  const w = word.toLowerCase().replace(/’/g, "'");
  const keys = [w];
  const add = (k: string) => k.length > 1 && !keys.includes(k) && keys.push(k);
  if (w.endsWith("'s")) add(w.slice(0, -2));
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s")) add(w.slice(0, -1));
  if (w.endsWith("ed")) {
    add(w.slice(0, -2));
    add(w.slice(0, -1));
    if (/([bdgmnprt])\1ed$/.test(w)) add(w.slice(0, -3));
  }
  if (w.endsWith("ing")) {
    add(w.slice(0, -3));
    add(w.slice(0, -3) + "e");
    if (/([bdgmnprt])\1ing$/.test(w)) add(w.slice(0, -4));
  }
  if (w.endsWith("er")) add(w.slice(0, -2));
  if (w.endsWith("est")) add(w.slice(0, -3));
  if (w.endsWith("ly")) add(w.slice(0, -2));
  return keys;
}

/** Mọi câu tiếng Anh cần giọng đọc của một bài ngữ pháp / bài đọc */
export function grammarLines(l: Pick<GrammarLesson, "examples" | "exercises">): string[] {
  return [...parseExamples(l.examples).map((e) => e.en), ...exercisesOf(l.exercises).map(spokenText)].filter((x): x is string => !!x);
}

export function readingLines(r: Pick<Reading, "body" | "questions">): string[] {
  return [...paragraphs(r.body).flatMap(splitSentences), ...exercisesOf(r.questions).map(spokenText)].filter((x): x is string => !!x);
}
