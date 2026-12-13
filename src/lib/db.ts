import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

/**
 * SQLite: một file duy nhất (DATA_DIR/study.db). Sao lưu = sao chép file này.
 * Bảng được tạo tự động khi khởi động; muốn đổi cấu trúc thì thêm bước vào MIGRATIONS (không sửa bước cũ).
 */
const MIGRATIONS: string[] = [
  `CREATE TABLE profiles (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     avatar TEXT NOT NULL,
     created_at INTEGER NOT NULL
   );
   CREATE TABLE progress (
     profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
     word_id TEXT NOT NULL,
     box INTEGER NOT NULL,
     due_at INTEGER NOT NULL,
     correct INTEGER NOT NULL DEFAULT 0,
     wrong INTEGER NOT NULL DEFAULT 0,
     updated_at INTEGER NOT NULL,
     PRIMARY KEY (profile_id, word_id)
   );
   CREATE TABLE activity (
     profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
     day TEXT NOT NULL,
     answers INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (profile_id, day)
   );`,
];

function open(): Database.Database {
  const dir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR ?? "./data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(path.join(dir, "study.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  const version = db.pragma("user_version", { simple: true }) as number;
  for (let i = version; i < MIGRATIONS.length; i++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[i]);
      db.pragma(`user_version = ${i + 1}`);
    })();
  }
  return db;
}

// Giữ một kết nối duy nhất (kể cả khi dev server nạp lại module)
const g = globalThis as unknown as { __studyDb?: Database.Database };

export function db(): Database.Database {
  g.__studyDb ??= open();
  return g.__studyDb;
}
