/**
 * Kiểm tra tổng hợp: tạo đề trộn 5 phần (từ vựng, phát âm IPA, ngữ pháp, đọc hiểu, nghe hội thoại)
 * từ nội dung của một cấp độ. Hàm thuần (không đọc cơ sở dữ liệu) để dễ kiểm thử.
 */
import { ipaFor, wordFor, type Variety } from "@/content/accent";
import { dialogueOf, exercisesOf, paragraphs, spokenText, type Dialogue, type Exercise, type GrammarLesson, type Reading, type Who } from "@/content/lesson-parse";
import type { Explain, VocabWord } from "@/content/vocab";

export type Section = "vocab" | "ipa" | "grammar" | "reading" | "listening";
export const SECTIONS: Section[] = ["vocab", "ipa", "grammar", "reading", "listening"];

/** Số câu mỗi phần theo độ dài bài */
export const TEST_LENGTHS = [10, 20, 30] as const;
export type TestLength = (typeof TEST_LENGTHS)[number];
const PLAN: Record<TestLength, Record<Section, number>> = {
  10: { vocab: 3, ipa: 1, grammar: 3, reading: 1, listening: 2 },
  20: { vocab: 6, ipa: 2, grammar: 6, reading: 3, listening: 3 },
  30: { vocab: 9, ipa: 3, grammar: 9, reading: 4, listening: 5 },
};

export type TestAsk = "meaning" | "word" | "listenWord" | "ipa" | "grammar" | "grammarListen" | "reading" | "listening";

export type TestQuestion = {
  id: string;
  section: Section;
  ask: TestAsk;
  /** Đề bài hiển thị ("" với câu nghe) */
  prompt: string;
  /** Câu tiếng Anh đọc to: câu nghe (tự phát) hoặc đề bài (nút 🔊) */
  speak?: string;
  options: string[];
  answer: number;
  explainVi?: string;
  explainJa?: string;
  /** Câu đọc lại sau khi trả lời */
  after?: string;
  /** Từ vựng: lưu kết quả vào ôn tập */
  wordId?: string;
  passage?: { title: string; text: string };
  dialogue?: { title: string; lines: { speaker: string; who: Who; en: string }[] };
};

export type TestContent = {
  words: VocabWord[];
  grammar: GrammarLesson[];
  readings: Reading[];
  dialogues: Dialogue[];
};

type Rand = () => number;

function shuffle<T>(arr: T[], rand: Rand): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function meaningOf(w: Pick<VocabWord, "vi" | "ja">, e: Explain): string {
  if (e === "vi") return w.vi;
  if (e === "ja") return w.ja || w.vi;
  return [w.vi, w.ja].filter(Boolean).join(" · ");
}

/** Đáp án đúng + tối đa 3 đáp án sai (khác nhau), đã xáo */
function choices(right: string, wrong: string[], rand: Rand): { options: string[]; answer: number } | null {
  const seen = new Set([right.trim().toLowerCase()]);
  const picked: string[] = [];
  for (const w of wrong) {
    const k = w.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    picked.push(w);
    if (picked.length === 3) break;
  }
  if (picked.length < 2) return null;
  const options = shuffle([right, ...picked], rand);
  return { options, answer: options.indexOf(right) };
}

function fromExercise(ex: Exercise, rand: Rand) {
  return choices(ex.answers[0], shuffle(ex.answers.slice(1), rand), rand);
}

const usable = (ex: Exercise) => (ex.kind === "choice" || ex.kind === "listen") && ex.answers.length >= 3;

type Maker = () => TestQuestion | null;

function vocabMakers(c: TestContent, v: Variety, e: Explain, rand: Rand, targets?: VocabWord[]): Maker[] {
  const ok = (w: VocabWord) => !!(w.en && w.vi);
  const pool = new Map([...c.words, ...(targets ?? [])].filter(ok).map((w) => [w.id, w]));
  const words = [...pool.values()];
  if (words.length < 4) return [];
  // targets: từ cần hỏi theo đúng thứ tự (nhiệm vụ mỗi ngày); không có thì hỏi ngẫu nhiên trong cả nhóm
  const asked = targets ? targets.filter(ok) : shuffle(words, rand);
  return asked.map((w, i) => () => {
    const others = shuffle(
      words.filter((x) => x.id !== w.id),
      rand,
    );
    const asks: TestAsk[] = ["meaning", "word", "listenWord"];
    const ask = asks[Math.floor(rand() * asks.length)];
    const en = wordFor(w, v);
    if (ask === "meaning") {
      const ch = choices(meaningOf(w, e), others.map((x) => meaningOf(x, e)), rand);
      return ch && { id: `v${i}`, section: "vocab", ask, prompt: en, speak: en, ...ch, wordId: w.id };
    }
    const ch = choices(en, others.map((x) => wordFor(x, v)), rand);
    if (!ch) return null;
    if (ask === "word") return { id: `v${i}`, section: "vocab", ask, prompt: meaningOf(w, e), ...ch, after: en, wordId: w.id };
    return { id: `v${i}`, section: "vocab", ask, prompt: "", speak: en, ...ch, after: en, wordId: w.id };
  });
}

function ipaMakers(c: TestContent, v: Variety, rand: Rand): Maker[] {
  const words = c.words.filter((w) => ipaFor(w, v));
  if (words.length < 4) return [];
  return shuffle(words, rand).map((w, i) => () => {
    const ipa = ipaFor(w, v);
    // đáp án sai: phiên âm có độ dài gần giống, để khó đoán hơn
    const near = shuffle(
      words.filter((x) => x.id !== w.id),
      rand,
    )
      .sort((a, b) => Math.abs(ipaFor(a, v).length - ipa.length) - Math.abs(ipaFor(b, v).length - ipa.length))
      .slice(0, 8);
    const ch = choices(`/${ipa}/`, shuffle(near, rand).map((x) => `/${ipaFor(x, v)}/`), rand);
    const en = wordFor(w, v);
    return ch && { id: `i${i}`, section: "ipa", ask: "ipa", prompt: en, speak: en, ...ch, after: en };
  });
}

function grammarMakers(c: TestContent, rand: Rand): Maker[] {
  const items = c.grammar.flatMap((l) => exercisesOf(l.exercises).filter(usable));
  return shuffle(items, rand).map((ex, i) => () => {
    const ch = fromExercise(ex, rand);
    if (!ch) return null;
    const listen = ex.kind === "listen";
    return {
      id: `g${i}`,
      section: "grammar",
      ask: listen ? "grammarListen" : "grammar",
      prompt: listen ? "" : ex.prompt,
      speak: listen ? ex.answers[0] : undefined,
      ...ch,
      explainVi: ex.explainVi,
      explainJa: ex.explainJa,
      after: spokenText(ex) ?? undefined,
    };
  });
}

/** Mỗi bài đọc / hội thoại một câu trước, rồi mới lấy câu thứ hai của cùng bài */
function roundRobin<T, Q>(groups: { item: T; qs: Q[] }[], rand: Rand): { item: T; q: Q }[] {
  const gs = shuffle(groups, rand).map((g) => ({ item: g.item, qs: shuffle(g.qs, rand) }));
  const out: { item: T; q: Q }[] = [];
  for (let k = 0; gs.some((g) => g.qs.length > k); k++) for (const g of gs) if (g.qs[k]) out.push({ item: g.item, q: g.qs[k] });
  return out;
}

function readingMakers(c: TestContent, rand: Rand): Maker[] {
  const list = roundRobin(
    c.readings.map((r) => ({ item: r, qs: exercisesOf(r.questions).filter(usable) })),
    rand,
  );
  return list.map(({ item: r, q: ex }, i) => () => {
    const ch = fromExercise(ex, rand);
    if (!ch) return null;
    const listen = ex.kind === "listen";
    return {
      id: `r${i}`,
      section: "reading",
      ask: "reading",
      prompt: listen ? "" : ex.prompt,
      speak: listen ? ex.answers[0] : ex.prompt,
      ...ch,
      explainVi: ex.explainVi,
      explainJa: ex.explainJa,
      passage: { title: `${r.emoji || "📰"} ${r.title.en}`, text: paragraphs(r.body).join("\n\n") },
    };
  });
}

function listeningMakers(c: TestContent, rand: Rand): Maker[] {
  const list = roundRobin(
    c.dialogues.map((d) => ({ item: d, qs: exercisesOf(d.questions).filter(usable) })).filter((g) => dialogueOf(g.item).lines.length),
    rand,
  );
  return list.map(({ item: d, q: ex }, i) => () => {
    const ch = fromExercise(ex, rand);
    if (!ch) return null;
    const lines = dialogueOf(d).lines.map((l) => ({ speaker: l.speaker, who: l.who, en: l.en }));
    const listen = ex.kind === "listen";
    return {
      id: `l${i}`,
      section: "listening",
      ask: "listening",
      prompt: listen ? "" : ex.prompt,
      speak: listen ? ex.answers[0] : ex.prompt,
      ...ch,
      explainVi: ex.explainVi,
      explainJa: ex.explainJa,
      dialogue: { title: `${d.emoji || "🎧"} ${d.title.en}`, lines },
    };
  });
}

type MixOpts = { variety: Variety; explain: Explain; rand?: Rand };

/** Tạo đề: đủ số câu theo kế hoạch; phần nào thiếu câu thì bù bằng phần khác. Thứ tự câu ngẫu nhiên. */
export function buildTest(c: TestContent, n: TestLength, opts: MixOpts): TestQuestion[] {
  const rand = opts.rand ?? Math.random;
  return shuffle(buildMix(c, PLAN[n], { ...opts, rand }), rand);
}

/** Nhiệm vụ 5 phút mỗi ngày: 5 từ (đến hạn ôn trước), 1 phiên âm, 1 câu ngữ pháp, 1 câu nghe */
export const MISSION_PLAN: Record<Section, number> = { vocab: 5, ipa: 1, grammar: 1, reading: 0, listening: 1 };

export function buildMission(c: TestContent, words: VocabWord[], opts: MixOpts): TestQuestion[] {
  // giữ thứ tự: từ vựng trước, rồi phát âm, ngữ pháp, nghe
  return buildMix(c, { ...MISSION_PLAN, vocab: Math.min(MISSION_PLAN.vocab, words.length) }, opts, words);
}

function buildMix(c: TestContent, plan: Record<Section, number>, opts: MixOpts, targets?: VocabWord[]): TestQuestion[] {
  const rand = opts.rand ?? Math.random;
  const n = Object.values(plan).reduce((a, b) => a + b, 0);
  const makers: Record<Section, Maker[]> = {
    vocab: vocabMakers(c, opts.variety, opts.explain, rand, targets),
    ipa: ipaMakers(c, opts.variety, rand),
    grammar: grammarMakers(c, rand),
    reading: readingMakers(c, rand),
    listening: listeningMakers(c, rand),
  };
  const take = (s: Section, k: number): TestQuestion[] => {
    const out: TestQuestion[] = [];
    while (out.length < k && makers[s].length) {
      const q = makers[s].shift()!();
      if (q) out.push(q);
    }
    return out;
  };
  const picked: TestQuestion[] = [];
  for (const s of SECTIONS) picked.push(...take(s, plan[s]));
  // bù phần thiếu (cấp độ ít nội dung); nhiệm vụ mỗi ngày chỉ bù bằng câu ngữ pháp / nghe / phiên âm
  const fill: Section[] = targets ? ["grammar", "listening", "ipa"] : ["vocab", "grammar", "reading", "listening", "ipa"];
  for (const s of fill) if (picked.length < n) picked.push(...take(s, n - picked.length));
  return picked;
}

export function parseLength(v: unknown): TestLength {
  const n = Number(v);
  return (TEST_LENGTHS as readonly number[]).includes(n) ? (n as TestLength) : 10;
}
