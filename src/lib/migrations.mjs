// Cấu trúc cơ sở dữ liệu (SQLite). Dùng chung cho app và scripts/create-admin.mjs.
// Muốn đổi cấu trúc: THÊM bước mới vào cuối, không sửa bước cũ.

/** @type {string[]} */
export const MIGRATIONS = [
  // 1: bản đầu tiên (mật khẩu chung + hồ sơ)
  `CREATE TABLE profiles (
     id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, avatar TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE TABLE progress (
     profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, word_id TEXT NOT NULL,
     box INTEGER NOT NULL, due_at INTEGER NOT NULL, correct INTEGER NOT NULL DEFAULT 0,
     wrong INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY (profile_id, word_id));
   CREATE TABLE activity (
     profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, day TEXT NOT NULL,
     answers INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (profile_id, day));`,

  // 2: tài khoản riêng (ID + mật khẩu, 3 vai trò), khu bé. Dữ liệu thử của bản 1 không giữ lại.
  `DROP TABLE activity;
   DROP TABLE progress;
   DROP TABLE profiles;
   CREATE TABLE users (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     login_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
     name TEXT NOT NULL,
     avatar TEXT NOT NULL,
     role TEXT NOT NULL CHECK (role IN ('admin', 'learner', 'kid')),
     password_hash TEXT NOT NULL,
     settings TEXT NOT NULL DEFAULT '{}',
     created_at INTEGER NOT NULL);
   CREATE TABLE sessions (
     token_hash TEXT PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     parent_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
     expires_at INTEGER NOT NULL);
   CREATE INDEX sessions_user ON sessions(user_id);
   CREATE TABLE progress (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, word_id TEXT NOT NULL,
     box INTEGER NOT NULL, due_at INTEGER NOT NULL, correct INTEGER NOT NULL DEFAULT 0,
     wrong INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, word_id));
   CREATE TABLE activity (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL,
     answers INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day));
   CREATE TABLE kid_stickers (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, object_id TEXT NOT NULL,
     earned_at INTEGER NOT NULL, PRIMARY KEY (user_id, object_id));
   CREATE TABLE kid_levels (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, game TEXT NOT NULL,
     category_id TEXT NOT NULL, level INTEGER NOT NULL, PRIMARY KEY (user_id, game, category_id));`,

  // 3: nội dung khu bé sửa được ở trang Quản lý (nội dung mặc định được chép vào khi app chạy lần đầu).
  //    Các cột name/ask/sound/q/say là JSON {"en","vi","ja"}.
  `CREATE TABLE kid_categories (
     id TEXT PRIMARY KEY, sort INTEGER NOT NULL, name TEXT NOT NULL, emoji TEXT NOT NULL, image TEXT,
     color TEXT NOT NULL, ask TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE kid_objects (
     id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES kid_categories(id) ON DELETE CASCADE,
     sort INTEGER NOT NULL, name TEXT NOT NULL, emoji TEXT NOT NULL, image TEXT,
     sound TEXT, q TEXT, say TEXT, hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX kid_objects_category ON kid_objects(category_id, sort);
   CREATE TABLE app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,

  // 4: giọng và câu nói chung của từng nhân vật (Quản lý → Nhân vật). NULL = dùng mặc định trong code.
  `CREATE TABLE kid_characters (id TEXT PRIMARY KEY, voice TEXT, phrases TEXT);`,

  // 5: video cho đồ vật khu bé: file tải lên, link YouTube, và chọn hiển thị hình hay video
  `ALTER TABLE kid_objects ADD COLUMN video TEXT;
   ALTER TABLE kid_objects ADD COLUMN youtube TEXT;
   ALTER TABLE kid_objects ADD COLUMN display TEXT NOT NULL DEFAULT 'image';`,
];

/**
 * Mở file SQLite và đưa cấu trúc lên bản mới nhất.
 * @param {typeof import("node:sqlite").DatabaseSync} DatabaseSync
 * @param {string} file
 */
export function openDatabase(DatabaseSync, file) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  const row = /** @type {{ user_version: number }} */ (db.prepare("PRAGMA user_version").get());
  for (let i = row.user_version; i < MIGRATIONS.length; i++) {
    db.exec("BEGIN IMMEDIATE");
    try {
      // Tắt khóa ngoại tạm thời không có tác dụng trong transaction, nên xóa bảng theo thứ tự con → cha (đã sắp sẵn)
      db.exec(MIGRATIONS[i]);
      db.exec(`PRAGMA user_version = ${i + 1}`);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  return db;
}
