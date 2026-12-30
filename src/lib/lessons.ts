import "server-only";
import type { Dialogue, GrammarLesson, Reading, Title3 } from "@/content/lesson-parse";
import { LESSON_PACKS, type LessonPack } from "@/content/lessons";
import { db, tx } from "./db";
import { makeId } from "./kid-content";
import { listLevels } from "./vocab";

/** Ngữ pháp và bài đọc: đọc và sửa trong cơ sở dữ liệu */

type GrammarRow = {
  id: string;
  level_id: string;
  sort: number;
  title: string;
  structure: string;
  explain_vi: string;
  explain_ja: string;
  examples: string;
  mistakes_vi: string;
  mistakes_ja: string;
  exercises: string;
  hidden: number;
};
type ReadingRow = {
  id: string;
  level_id: string;
  sort: number;
  title: string;
  emoji: string;
  body: string;
  translation_vi: string;
  translation_ja: string;
  glossary: string;
  note_vi: string;
  note_ja: string;
  grammar_ids: string;
  questions: string;
  hidden: number;
};

type DialogueRow = { id: string; level_id: string; sort: number; title: string; emoji: string; voices: string; lines: string; questions: string; hidden: number };

const D_COLS = ["emoji", "voices", "lines", "questions"] as const;
const dValues = (d: Omit<Dialogue, "id" | "levelId" | "title">) => [d.emoji, d.voices, d.lines, d.questions];

const G_COLS = ["structure", "explain_vi", "explain_ja", "examples", "mistakes_vi", "mistakes_ja", "exercises"] as const;
const R_COLS = ["emoji", "body", "translation_vi", "translation_ja", "glossary", "note_vi", "note_ja", "grammar_ids", "questions"] as const;

function gValues(l: Omit<GrammarLesson, "id" | "levelId" | "title">) {
  return [l.structure, l.explainVi, l.explainJa, l.examples, l.mistakesVi, l.mistakesJa, l.exercises];
}
function rValues(r: Omit<Reading, "id" | "levelId" | "title">) {
  return [r.emoji, r.body, r.translationVi, r.translationJa, r.glossary, r.noteVi, r.noteJa, r.grammarIds, r.questions];
}

const nextSort = (table: string, levelId: string) =>
  (db().prepare(`SELECT COALESCE(MAX(sort), -1) + 1 AS m FROM ${table} WHERE level_id = ?`).get(levelId) as { m: number }).m;

function applyPack(p: LessonPack) {
  const d = db();
  const levels = new Set(listLevels({ includeHidden: true }).map((l) => l.id));
  for (const l of p.grammar ?? []) {
    if (!levels.has(l.levelId)) continue;
    d.prepare(
      `INSERT OR IGNORE INTO grammar_lessons (id, level_id, sort, title, ${G_COLS.join(", ")}, hidden) VALUES (?, ?, ?, ?, ${G_COLS.map(() => "?").join(", ")}, 0)`,
    ).run(l.id, l.levelId, nextSort("grammar_lessons", l.levelId), JSON.stringify(l.title), ...gValues(l));
  }
  for (const r of p.readings ?? []) {
    if (!levels.has(r.levelId)) continue;
    d.prepare(
      `INSERT OR IGNORE INTO readings (id, level_id, sort, title, ${R_COLS.join(", ")}, hidden) VALUES (?, ?, ?, ?, ${R_COLS.map(() => "?").join(", ")}, 0)`,
    ).run(r.id, r.levelId, nextSort("readings", r.levelId), JSON.stringify(r.title), ...rValues(r));
  }
  for (const x of p.dialogues ?? []) {
    if (!levels.has(x.levelId)) continue;
    d.prepare(
      `INSERT OR IGNORE INTO dialogues (id, level_id, sort, title, ${D_COLS.join(", ")}, hidden) VALUES (?, ?, ?, ?, ${D_COLS.map(() => "?").join(", ")}, 0)`,
    ).run(x.id, x.levelId, nextSort("dialogues", x.levelId), JSON.stringify(x.title), ...dValues(x));
  }
}

function ensureSeeded() {
  const g = globalThis as unknown as { __lessonsSeeded?: boolean };
  if (g.__lessonsSeeded) return;
  listLevels(); // chép gói từ vựng trước (cấp độ)
  const d = db();
  for (const p of LESSON_PACKS) {
    const key = `lesson_pack:${p.id}`;
    if (d.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(key)) continue;
    tx(() => {
      applyPack(p);
      d.prepare("INSERT INTO app_meta (key, value) VALUES (?, ?)").run(key, String(Date.now()));
    });
  }
  g.__lessonsSeeded = true;
}

const toGrammar = (r: GrammarRow): GrammarLesson => ({
  id: r.id,
  levelId: r.level_id,
  title: JSON.parse(r.title),
  structure: r.structure,
  explainVi: r.explain_vi,
  explainJa: r.explain_ja,
  examples: r.examples,
  mistakesVi: r.mistakes_vi,
  mistakesJa: r.mistakes_ja,
  exercises: r.exercises,
  hidden: !!r.hidden,
});

const toReading = (r: ReadingRow): Reading => ({
  id: r.id,
  levelId: r.level_id,
  title: JSON.parse(r.title),
  emoji: r.emoji,
  body: r.body,
  translationVi: r.translation_vi,
  translationJa: r.translation_ja,
  glossary: r.glossary,
  noteVi: r.note_vi,
  noteJa: r.note_ja,
  grammarIds: r.grammar_ids,
  questions: r.questions,
  hidden: !!r.hidden,
});

/** Thứ tự: theo thứ tự cấp độ, rồi thứ tự trong cấp độ */
function levelOrder(): Map<string, number> {
  return new Map(listLevels({ includeHidden: true }).map((l, i) => [l.id, i]));
}

export function listGrammar({ includeHidden = false } = {}): GrammarLesson[] {
  ensureSeeded();
  const order = levelOrder();
  const hiddenLevels = new Set(listLevels({ includeHidden: true }).filter((l) => l.hidden).map((l) => l.id));
  return (db().prepare(`SELECT * FROM grammar_lessons ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as GrammarRow[])
    .map(toGrammar)
    .filter((l) => includeHidden || !hiddenLevels.has(l.levelId))
    .sort((a, b) => (order.get(a.levelId) ?? 99) - (order.get(b.levelId) ?? 99));
}

export function getGrammar(id: string, opts?: { includeHidden?: boolean }): GrammarLesson | undefined {
  return listGrammar(opts).find((l) => l.id === id);
}

export function listReadings({ includeHidden = false } = {}): Reading[] {
  ensureSeeded();
  const order = levelOrder();
  const hiddenLevels = new Set(listLevels({ includeHidden: true }).filter((l) => l.hidden).map((l) => l.id));
  return (db().prepare(`SELECT * FROM readings ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as ReadingRow[])
    .map(toReading)
    .filter((r) => includeHidden || !hiddenLevels.has(r.levelId))
    .sort((a, b) => (order.get(a.levelId) ?? 99) - (order.get(b.levelId) ?? 99));
}

export function getReading(id: string, opts?: { includeHidden?: boolean }): Reading | undefined {
  return listReadings(opts).find((r) => r.id === id);
}

const toDialogue = (r: DialogueRow): Dialogue => ({
  id: r.id,
  levelId: r.level_id,
  title: JSON.parse(r.title),
  emoji: r.emoji,
  voices: r.voices,
  lines: r.lines,
  questions: r.questions,
  hidden: !!r.hidden,
});

export function listDialogues({ includeHidden = false } = {}): Dialogue[] {
  ensureSeeded();
  const order = levelOrder();
  const hiddenLevels = new Set(listLevels({ includeHidden: true }).filter((l) => l.hidden).map((l) => l.id));
  return (db().prepare(`SELECT * FROM dialogues ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as DialogueRow[])
    .map(toDialogue)
    .filter((r) => includeHidden || !hiddenLevels.has(r.levelId))
    .sort((a, b) => (order.get(a.levelId) ?? 99) - (order.get(b.levelId) ?? 99));
}

export function getDialogue(id: string, opts?: { includeHidden?: boolean }): Dialogue | undefined {
  return listDialogues(opts).find((r) => r.id === id);
}

// ── Sửa (trang quản lý) ──────────────────────────────────────────────────────

export type GrammarInput = Omit<GrammarLesson, "id">;
export type ReadingInput = Omit<Reading, "id">;

const taken = (table: string) => (id: string) => !!db().prepare(`SELECT 1 FROM ${table} WHERE id = ?`).get(id);

export function createGrammar(levelId: string, title: Title3): string {
  ensureSeeded();
  const id = makeId(`${levelId}-${title.en}`, taken("grammar_lessons"));
  db()
    .prepare("INSERT INTO grammar_lessons (id, level_id, sort, title, hidden) VALUES (?, ?, ?, ?, 0)")
    .run(id, levelId, nextSort("grammar_lessons", levelId), JSON.stringify(title));
  return id;
}

export function updateGrammar(id: string, l: GrammarInput) {
  const old = getGrammar(id, { includeHidden: true });
  db()
    .prepare(`UPDATE grammar_lessons SET level_id = ?, title = ?, ${G_COLS.map((c) => `${c} = ?`).join(", ")}, hidden = ?,
              sort = CASE WHEN level_id = ? THEN sort ELSE ? END WHERE id = ?`)
    .run(l.levelId, JSON.stringify(l.title), ...gValues(l), l.hidden ? 1 : 0, l.levelId, old?.levelId === l.levelId ? 0 : nextSort("grammar_lessons", l.levelId), id);
}

export function createReading(levelId: string, title: Title3): string {
  ensureSeeded();
  const id = makeId(`${levelId}-${title.en}`, taken("readings"));
  db().prepare("INSERT INTO readings (id, level_id, sort, title, hidden) VALUES (?, ?, ?, ?, 0)").run(id, levelId, nextSort("readings", levelId), JSON.stringify(title));
  return id;
}

export function updateReading(id: string, r: ReadingInput) {
  const old = getReading(id, { includeHidden: true });
  db()
    .prepare(`UPDATE readings SET level_id = ?, title = ?, ${R_COLS.map((c) => `${c} = ?`).join(", ")}, hidden = ?,
              sort = CASE WHEN level_id = ? THEN sort ELSE ? END WHERE id = ?`)
    .run(r.levelId, JSON.stringify(r.title), ...rValues(r), r.hidden ? 1 : 0, r.levelId, old?.levelId === r.levelId ? 0 : nextSort("readings", r.levelId), id);
}

export type DialogueInput = Omit<Dialogue, "id">;

export function createDialogue(levelId: string, title: Title3): string {
  ensureSeeded();
  const id = makeId(`${levelId}-${title.en}`, taken("dialogues"));
  db().prepare("INSERT INTO dialogues (id, level_id, sort, title, hidden) VALUES (?, ?, ?, ?, 0)").run(id, levelId, nextSort("dialogues", levelId), JSON.stringify(title));
  return id;
}

export function updateDialogue(id: string, r: DialogueInput) {
  const old = getDialogue(id, { includeHidden: true });
  db()
    .prepare(`UPDATE dialogues SET level_id = ?, title = ?, ${D_COLS.map((c) => `${c} = ?`).join(", ")}, hidden = ?,
              sort = CASE WHEN level_id = ? THEN sort ELSE ? END WHERE id = ?`)
    .run(r.levelId, JSON.stringify(r.title), ...dValues(r), r.hidden ? 1 : 0, r.levelId, old?.levelId === r.levelId ? 0 : nextSort("dialogues", r.levelId), id);
}

const TABLES = { grammar: "grammar_lessons", reading: "readings", listening: "dialogues" } as const;
export type LessonKind = keyof typeof TABLES;

export function deleteLesson(kind: LessonKind, id: string) {
  db().prepare(`DELETE FROM ${TABLES[kind]} WHERE id = ?`).run(id);
}

/** Đổi thứ tự trong cùng cấp độ */
export function moveLesson(kind: LessonKind, id: string, dir: -1 | 1) {
  const d = db();
  const table = TABLES[kind];
  tx(() => {
    const ids = (d.prepare(`SELECT id FROM ${table} WHERE level_id = (SELECT level_id FROM ${table} WHERE id = ?) ORDER BY sort, id`).all(id) as { id: string }[]).map(
      (r) => r.id,
    );
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const upd = d.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
    ids.forEach((x, k) => upd.run(k, x));
  });
}
