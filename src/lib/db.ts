import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { openDatabase } from "./migrations.mjs";

/**
 * SQLite có sẵn trong Node (node:sqlite) — không cần thư viện biên dịch, chạy được trên Windows/Mac/Linux.
 * Một file duy nhất: DATA_DIR/study.db. Sao lưu = sao chép file này.
 */
function open(): DatabaseSync {
  const dir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR ?? "./data");
  fs.mkdirSync(dir, { recursive: true });
  return openDatabase(DatabaseSync, path.join(dir, "study.db"));
}

// Giữ một kết nối duy nhất (kể cả khi dev server nạp lại module)
const g = globalThis as unknown as { __studyDb?: DatabaseSync };

export function db(): DatabaseSync {
  g.__studyDb ??= open();
  return g.__studyDb;
}

/** Chạy fn trong một transaction */
export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    d.exec("COMMIT");
    return result;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}
