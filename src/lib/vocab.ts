import "server-only";
import {
  VOCAB_PACKS,
  type IpaKind,
  type IpaPair,
  type IpaSound,
  type VocabLevel,
  type VocabPack,
  type VocabTopic,
  type VocabWord,
} from "@/content/vocab";
import { UK_PACKS, type UkPack } from "@/content/vocab-uk";
import { db, tx } from "./db";
import { makeId } from "./kid-content";

/** Từ vựng, IPA, cặp từ: đọc và sửa trong cơ sở dữ liệu (nội dung mặc định chép vào từ VOCAB_PACKS) */

type LevelRow = { id: string; sort: number; code: string; name: string; hidden: number };
type TopicRow = { id: string; level_id: string; sort: number; title: string; emoji: string; hidden: number };
type WordRow = {
  id: string;
  topic_id: string;
  sort: number;
  en: string;
  ipa: string;
  en_uk: string;
  ipa_uk: string;
  pos: string;
  vi: string;
  ja: string;
  emoji: string;
  example: string;
  example_vi: string;
  example_ja: string;
  hidden: number;
};
type IpaRow = {
  id: string;
  sort: number;
  symbol: string;
  kind: string;
  howto_vi: string;
  howto_ja: string;
  note_vi: string;
  note_ja: string;
  examples: string;
  hidden: number;
  symbol_uk: string;
  accent: string;
};
type PairRow = { id: string; sort: number; a: string; a_ipa: string; b: string; b_ipa: string; sounds: string; hidden: number };

const WORD_COLS = ["en", "ipa", "en_uk", "ipa_uk", "pos", "vi", "ja", "emoji", "example", "example_vi", "example_ja"] as const;

function wordValues(w: VocabWord): Record<(typeof WORD_COLS)[number], string> {
  return {
    en: w.en,
    ipa: w.ipa ?? "",
    en_uk: w.enUk ?? "",
    ipa_uk: w.ipaUk ?? "",
    pos: w.pos ?? "",
    vi: w.vi,
    ja: w.ja,
    emoji: w.emoji ?? "",
    example: w.example ?? "",
    example_vi: w.exampleVi ?? "",
    example_ja: w.exampleJa ?? "",
  };
}

function nextSort(table: string, where = "", ...args: string[]): number {
  return (db().prepare(`SELECT COALESCE(MAX(sort), -1) + 1 AS m FROM ${table} ${where}`).get(...args) as { m: number }).m;
}

function applyPack(p: VocabPack) {
  const d = db();
  for (const l of p.levels ?? []) {
    d.prepare("INSERT OR IGNORE INTO vocab_levels (id, sort, code, name, hidden) VALUES (?, ?, ?, ?, 0)").run(
      l.id,
      nextSort("vocab_levels"),
      l.code,
      JSON.stringify(l.name),
    );
  }
  for (const t of p.topics ?? []) {
    if (!d.prepare("SELECT 1 FROM vocab_levels WHERE id = ?").get(t.levelId)) continue;
    d.prepare("INSERT OR IGNORE INTO vocab_topics (id, level_id, sort, title, emoji, hidden) VALUES (?, ?, ?, ?, ?, 0)").run(
      t.id,
      t.levelId,
      nextSort("vocab_topics", "WHERE level_id = ?", t.levelId),
      JSON.stringify(t.title),
      t.emoji,
    );
    for (const w of t.words) {
      const v = wordValues(w);
      const exists = d.prepare("SELECT 1 FROM vocab_words WHERE id = ?").get(w.id);
      if (!exists) {
        d.prepare(
          `INSERT INTO vocab_words (id, topic_id, sort, ${WORD_COLS.join(", ")}, hidden) VALUES (?, ?, ?, ${WORD_COLS.map(() => "?").join(", ")}, 0)`,
        ).run(w.id, t.id, nextSort("vocab_words", "WHERE topic_id = ?", t.id), ...WORD_COLS.map((c) => v[c]));
      } else if (p.fillEmpty) {
        d.prepare(`UPDATE vocab_words SET ${WORD_COLS.map((c) => `${c} = CASE WHEN ${c} = '' THEN ? ELSE ${c} END`).join(", ")} WHERE id = ?`).run(
          ...WORD_COLS.map((c) => v[c]),
          w.id,
        );
      }
    }
  }
  for (const s of p.ipa ?? []) {
    const vals = [s.howtoVi ?? "", s.howtoJa ?? "", s.noteVi ?? "", s.noteJa ?? ""];
    if (!d.prepare("SELECT 1 FROM ipa_sounds WHERE id = ?").get(s.id)) {
      d.prepare(
        "INSERT INTO ipa_sounds (id, sort, symbol, kind, howto_vi, howto_ja, note_vi, note_ja, examples, hidden, symbol_uk, accent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)",
      ).run(s.id, nextSort("ipa_sounds"), s.symbol, s.kind, ...vals, JSON.stringify(s.examples), s.symbolUk ?? "", s.accent ?? "");
    } else if (p.fillEmpty) {
      d.prepare(
        `UPDATE ipa_sounds SET ${["howto_vi", "howto_ja", "note_vi", "note_ja"].map((c) => `${c} = CASE WHEN ${c} = '' THEN ? ELSE ${c} END`).join(", ")},
           examples = CASE WHEN examples = '[]' THEN ? ELSE examples END WHERE id = ?`,
      ).run(...vals, JSON.stringify(s.examples), s.id);
    }
  }
  for (const x of p.pairs ?? []) {
    d.prepare("INSERT OR IGNORE INTO ipa_pairs (id, sort, a, a_ipa, b, b_ipa, sounds, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, 0)").run(
      x.id,
      nextSort("ipa_pairs"),
      x.a,
      x.aIpa,
      x.b,
      x.bIpa,
      x.sounds,
    );
  }
}

/**
 * Thêm phần Anh-Anh vào nội dung đã có: chỉ điền ô còn trống, theo chữ tiếng Anh (cả từ bố mẹ tự thêm nếu trùng chữ).
 * Từ có en_uk mặc định chỉ được điền khi tiếng Anh chưa bị sửa (vẫn đúng chữ trong gói).
 */
function applyUk(u: UkPack) {
  const d = db();
  const setIpa = d.prepare("UPDATE vocab_words SET ipa_uk = ? WHERE lower(en) = ? AND ipa_uk = ''");
  const setEn = d.prepare("UPDATE vocab_words SET en_uk = ? WHERE lower(en) = ? AND en_uk = ''");
  for (const [en, x] of Object.entries(u.words)) {
    if (x.ipa) setIpa.run(x.ipa, en);
    if (x.en) setEn.run(x.en, en);
  }
  for (const s of u.ipa) {
    const r = d.prepare("SELECT examples FROM ipa_sounds WHERE id = ?").get(s.id) as { examples: string } | undefined;
    if (!r) {
      d.prepare(
        "INSERT INTO ipa_sounds (id, sort, symbol, kind, howto_vi, howto_ja, note_vi, note_ja, examples, hidden, symbol_uk, accent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)",
      ).run(s.id, nextSort("ipa_sounds"), s.symbol ?? "", s.kind ?? "vowel", s.howtoVi ?? "", s.howtoJa ?? "", s.noteVi ?? "", s.noteJa ?? "", JSON.stringify(s.examples ?? []), s.symbolUk ?? "", s.accent ?? "");
      continue;
    }
    // ví dụ: thêm phiên âm Anh-Anh cho ví dụ cùng chữ
    const exs = JSON.parse(r.examples) as IpaSound["examples"];
    const uk = new Map((s.examples ?? []).map((e) => [e.en.toLowerCase(), e.ipaUk ?? ""]));
    for (const e of exs) if (!e.ipaUk && uk.get(e.en.toLowerCase())) e.ipaUk = uk.get(e.en.toLowerCase());
    d.prepare("UPDATE ipa_sounds SET symbol_uk = CASE WHEN symbol_uk = '' THEN ? ELSE symbol_uk END, accent = CASE WHEN accent = '' THEN ? ELSE accent END, examples = ? WHERE id = ?").run(
      s.symbolUk ?? "",
      s.accent ?? "",
      JSON.stringify(exs),
      s.id,
    );
  }
}

/** Chép các gói nội dung chưa chép (mỗi gói một lần) */
function ensureSeeded() {
  const d = db();
  const g = globalThis as unknown as { __vocabSeeded?: boolean };
  if (g.__vocabSeeded) return;
  for (const p of VOCAB_PACKS) {
    const key = `vocab_pack:${p.id}`;
    if (d.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(key)) continue;
    tx(() => {
      applyPack(p);
      d.prepare("INSERT INTO app_meta (key, value) VALUES (?, ?)").run(key, String(Date.now()));
    });
  }
  for (const u of UK_PACKS) {
    const key = `vocab_uk:${u.id}`;
    if (d.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(key)) continue;
    tx(() => {
      applyUk(u);
      d.prepare("INSERT INTO app_meta (key, value) VALUES (?, ?)").run(key, String(Date.now()));
    });
  }
  g.__vocabSeeded = true;
}

function toWord(r: WordRow): VocabWord {
  return {
    id: r.id,
    en: r.en,
    ipa: r.ipa,
    enUk: r.en_uk,
    ipaUk: r.ipa_uk,
    pos: r.pos,
    vi: r.vi,
    ja: r.ja,
    emoji: r.emoji,
    example: r.example,
    exampleVi: r.example_vi,
    exampleJa: r.example_ja,
    hidden: !!r.hidden,
  };
}

/** Cả cây cấp độ → chủ đề → từ */
export function listLevels({ includeHidden = false } = {}): VocabLevel[] {
  ensureSeeded();
  const h = includeHidden ? "" : "WHERE hidden = 0";
  const levels = db().prepare(`SELECT * FROM vocab_levels ${h} ORDER BY sort, id`).all() as LevelRow[];
  const topics = db().prepare(`SELECT * FROM vocab_topics ${h} ORDER BY sort, id`).all() as TopicRow[];
  const words = db().prepare(`SELECT * FROM vocab_words ${h} ORDER BY sort, id`).all() as WordRow[];
  const byTopic = new Map<string, VocabWord[]>();
  for (const w of words) {
    if (!byTopic.has(w.topic_id)) byTopic.set(w.topic_id, []);
    byTopic.get(w.topic_id)!.push(toWord(w));
  }
  return levels.map((l) => ({
    id: l.id,
    code: l.code,
    name: JSON.parse(l.name),
    hidden: !!l.hidden,
    topics: topics
      .filter((t) => t.level_id === l.id)
      .map((t) => ({ id: t.id, levelId: t.level_id, title: JSON.parse(t.title), emoji: t.emoji, hidden: !!t.hidden, words: byTopic.get(t.id) ?? [] })),
  }));
}

export function getLevel(id: string, opts?: { includeHidden?: boolean }): VocabLevel | undefined {
  return listLevels(opts).find((l) => l.id === id);
}

export function getTopic(id: string, opts?: { includeHidden?: boolean }): { level: VocabLevel; topic: VocabTopic } | undefined {
  for (const level of listLevels(opts)) {
    const topic = level.topics.find((t) => t.id === id);
    if (topic) return { level, topic };
  }
  return undefined;
}

export function getWordEntry(id: string, opts?: { includeHidden?: boolean }): { level: VocabLevel; topic: VocabTopic; word: VocabWord } | undefined {
  for (const level of listLevels(opts)) {
    for (const topic of level.topics) {
      const word = topic.words.find((w) => w.id === id);
      if (word) return { level, topic, word };
    }
  }
  return undefined;
}

/** Mọi từ đang hiện (để chọn đáp án nhiễu, ôn tập) */
export function allWords(): { word: VocabWord; topicId: string; levelId: string }[] {
  return listLevels().flatMap((l) => l.topics.flatMap((t) => t.words.map((word) => ({ word, topicId: t.id, levelId: l.id }))));
}

export function isKnownWord(id: string): boolean {
  ensureSeeded();
  return !!db().prepare("SELECT 1 FROM vocab_words WHERE id = ?").get(id);
}

function toIpa(r: IpaRow): IpaSound {
  return {
    id: r.id,
    symbol: r.symbol,
    symbolUk: r.symbol_uk,
    accent: r.accent === "us" || r.accent === "uk" ? r.accent : "",
    kind: r.kind as IpaKind,
    howtoVi: r.howto_vi,
    howtoJa: r.howto_ja,
    noteVi: r.note_vi,
    noteJa: r.note_ja,
    examples: JSON.parse(r.examples),
    hidden: !!r.hidden,
  };
}

export function listIpa({ includeHidden = false } = {}): IpaSound[] {
  ensureSeeded();
  return (db().prepare(`SELECT * FROM ipa_sounds ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as IpaRow[]).map(toIpa);
}

export function getIpa(id: string, opts?: { includeHidden?: boolean }): IpaSound | undefined {
  return listIpa(opts).find((s) => s.id === id);
}

export function listPairs({ includeHidden = false } = {}): IpaPair[] {
  ensureSeeded();
  return (db().prepare(`SELECT * FROM ipa_pairs ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as PairRow[]).map((r) => ({
    id: r.id,
    a: r.a,
    aIpa: r.a_ipa,
    b: r.b,
    bIpa: r.b_ipa,
    sounds: r.sounds,
    hidden: !!r.hidden,
  }));
}

/** Cặp từ có chứa âm này (so theo ký hiệu trong cột "sounds") */
export function pairsForSound(symbol: string): IpaPair[] {
  return listPairs().filter((p) => p.sounds.split("/").map((x) => x.trim().split(/\s+/)[0]).includes(symbol));
}

// ── Sửa (trang quản lý) ──────────────────────────────────────────────────────

export type LevelInput = { code: string; name: { vi: string; ja: string }; hidden: boolean };
export type TopicInput = { title: { en: string; vi: string; ja: string }; emoji: string; hidden: boolean };
export type WordInput = Omit<VocabWord, "id">;
export type IpaInput = Omit<IpaSound, "id">;
export type PairInput = Omit<IpaPair, "id">;

const taken = (table: string) => (id: string) => !!db().prepare(`SELECT 1 FROM ${table} WHERE id = ?`).get(id);

export function createLevel(input: LevelInput): string {
  ensureSeeded();
  const id = makeId(input.code, taken("vocab_levels"));
  db().prepare("INSERT INTO vocab_levels (id, sort, code, name, hidden) VALUES (?, ?, ?, ?, ?)").run(
    id,
    nextSort("vocab_levels"),
    input.code,
    JSON.stringify(input.name),
    input.hidden ? 1 : 0,
  );
  return id;
}

export function updateLevel(id: string, input: LevelInput) {
  db().prepare("UPDATE vocab_levels SET code = ?, name = ?, hidden = ? WHERE id = ?").run(input.code, JSON.stringify(input.name), input.hidden ? 1 : 0, id);
}

export function createTopic(levelId: string, input: TopicInput): string {
  ensureSeeded();
  const id = makeId(input.title.en, taken("vocab_topics"));
  db().prepare("INSERT INTO vocab_topics (id, level_id, sort, title, emoji, hidden) VALUES (?, ?, ?, ?, ?, ?)").run(
    id,
    levelId,
    nextSort("vocab_topics", "WHERE level_id = ?", levelId),
    JSON.stringify(input.title),
    input.emoji,
    input.hidden ? 1 : 0,
  );
  return id;
}

export function updateTopic(id: string, input: TopicInput & { levelId?: string }) {
  db()
    .prepare("UPDATE vocab_topics SET title = ?, emoji = ?, hidden = ?, level_id = COALESCE(?, level_id) WHERE id = ?")
    .run(JSON.stringify(input.title), input.emoji, input.hidden ? 1 : 0, input.levelId ?? null, id);
}

export function createWord(topicId: string, input: WordInput): string {
  ensureSeeded();
  const id = `${topicId}.${makeId(input.en, (x) => taken("vocab_words")(`${topicId}.${x}`))}`;
  const v = wordValues({ ...input, id });
  db()
    .prepare(
      `INSERT INTO vocab_words (id, topic_id, sort, ${WORD_COLS.join(", ")}, hidden) VALUES (?, ?, ?, ${WORD_COLS.map(() => "?").join(", ")}, ?)`,
    )
    .run(id, topicId, nextSort("vocab_words", "WHERE topic_id = ?", topicId), ...WORD_COLS.map((c) => v[c]), input.hidden ? 1 : 0);
  return id;
}

export function updateWord(id: string, input: WordInput) {
  const v = wordValues({ ...input, id });
  db()
    .prepare(`UPDATE vocab_words SET ${WORD_COLS.map((c) => `${c} = ?`).join(", ")}, hidden = ? WHERE id = ?`)
    .run(...WORD_COLS.map((c) => v[c]), input.hidden ? 1 : 0, id);
}

export function createIpa(input: IpaInput): string {
  ensureSeeded();
  const id = makeId(input.examples[0]?.en ? `${input.kind}-${input.examples[0].en}` : input.kind, taken("ipa_sounds"));
  db()
    .prepare("INSERT INTO ipa_sounds (id, sort, symbol, kind, howto_vi, howto_ja, note_vi, note_ja, examples, hidden, symbol_uk, accent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, nextSort("ipa_sounds"), ...ipaValues(input));
  return id;
}

function ipaValues(s: IpaInput) {
  return [s.symbol, s.kind, s.howtoVi ?? "", s.howtoJa ?? "", s.noteVi ?? "", s.noteJa ?? "", JSON.stringify(s.examples), s.hidden ? 1 : 0, s.symbolUk ?? "", s.accent ?? ""] as const;
}

export function updateIpa(id: string, input: IpaInput) {
  db()
    .prepare("UPDATE ipa_sounds SET symbol = ?, kind = ?, howto_vi = ?, howto_ja = ?, note_vi = ?, note_ja = ?, examples = ?, hidden = ?, symbol_uk = ?, accent = ? WHERE id = ?")
    .run(...ipaValues(input), id);
}

/** Thay toàn bộ danh sách cặp từ (trang quản lý sửa dạng mỗi dòng một cặp). Giữ id của cặp không đổi. */
export function replacePairs(pairs: PairInput[]) {
  tx(() => {
    const d = db();
    d.prepare("DELETE FROM ipa_pairs").run();
    const seen = new Set<string>();
    pairs.forEach((p, i) => {
      let id = `${p.a}-${p.b}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      while (seen.has(id)) id += "-2";
      seen.add(id);
      d.prepare("INSERT INTO ipa_pairs (id, sort, a, a_ipa, b, b_ipa, sounds, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
        id,
        i,
        p.a,
        p.aIpa,
        p.b,
        p.bIpa,
        p.sounds,
        p.hidden ? 1 : 0,
      );
    });
  });
}

const TABLES = { level: "vocab_levels", topic: "vocab_topics", word: "vocab_words", ipa: "ipa_sounds" } as const;
export type VocabKind = keyof typeof TABLES;

export function deleteItem(kind: VocabKind, id: string) {
  db().prepare(`DELETE FROM ${TABLES[kind]} WHERE id = ?`).run(id);
}

/** Đổi thứ tự trong cùng nhóm (cấp độ / chủ đề trong cấp độ / từ trong chủ đề / âm IPA) */
export function moveItem(kind: VocabKind, id: string, dir: -1 | 1) {
  const d = db();
  const table = TABLES[kind];
  const group = kind === "topic" ? "level_id" : kind === "word" ? "topic_id" : null;
  tx(() => {
    const ids = (
      group
        ? d.prepare(`SELECT id FROM ${table} WHERE ${group} = (SELECT ${group} FROM ${table} WHERE id = ?) ORDER BY sort, id`).all(id)
        : d.prepare(`SELECT id FROM ${table} ORDER BY sort, id`).all()
    ).map((r) => (r as { id: string }).id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const upd = d.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
    ids.forEach((x, k) => upd.run(k, x));
  });
}
