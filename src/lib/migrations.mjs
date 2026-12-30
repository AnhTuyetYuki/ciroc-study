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

  // 6: khu người lớn: từ vựng theo cấp độ và chủ đề, 44 âm IPA, cặp từ dễ nhầm, kết quả bài làm.
  //    Nội dung mặc định nằm trong src/content/vocab*.ts, chép vào theo từng "gói" (app_meta vocab_pack:<id>).
  //    progress.word_id trỏ tới vocab_words.id (giữ nguyên id cũ, ví dụ "animals.dog").
  `CREATE TABLE vocab_levels (
     id TEXT PRIMARY KEY, sort INTEGER NOT NULL, code TEXT NOT NULL, name TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE vocab_topics (
     id TEXT PRIMARY KEY, level_id TEXT NOT NULL REFERENCES vocab_levels(id) ON DELETE CASCADE, sort INTEGER NOT NULL,
     title TEXT NOT NULL, emoji TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX vocab_topics_level ON vocab_topics(level_id, sort);
   CREATE TABLE vocab_words (
     id TEXT PRIMARY KEY, topic_id TEXT NOT NULL REFERENCES vocab_topics(id) ON DELETE CASCADE, sort INTEGER NOT NULL,
     en TEXT NOT NULL, ipa TEXT NOT NULL DEFAULT '', pos TEXT NOT NULL DEFAULT '', vi TEXT NOT NULL, ja TEXT NOT NULL,
     emoji TEXT NOT NULL DEFAULT '', example TEXT NOT NULL DEFAULT '', example_vi TEXT NOT NULL DEFAULT '',
     example_ja TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX vocab_words_topic ON vocab_words(topic_id, sort);
   CREATE TABLE ipa_sounds (
     id TEXT PRIMARY KEY, sort INTEGER NOT NULL, symbol TEXT NOT NULL, kind TEXT NOT NULL,
     howto_vi TEXT NOT NULL DEFAULT '', howto_ja TEXT NOT NULL DEFAULT '', note_vi TEXT NOT NULL DEFAULT '',
     note_ja TEXT NOT NULL DEFAULT '', examples TEXT NOT NULL DEFAULT '[]', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE ipa_pairs (
     id TEXT PRIMARY KEY, sort INTEGER NOT NULL, a TEXT NOT NULL, a_ipa TEXT NOT NULL DEFAULT '', b TEXT NOT NULL,
     b_ipa TEXT NOT NULL DEFAULT '', sounds TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE quiz_results (
     id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     kind TEXT NOT NULL, scope TEXT NOT NULL, total INTEGER NOT NULL, correct INTEGER NOT NULL, at INTEGER NOT NULL);
   CREATE INDEX quiz_results_user ON quiz_results(user_id, at);`,

  // 7: ngữ pháp và đọc hiểu (theo cấp độ của từ vựng). Ví dụ, bài tập, chú giải lưu dạng "mỗi dòng một mục"
  //    (cách đọc trong src/content/lesson-parse.ts). Nội dung mặc định chép vào theo gói (app_meta lesson_pack:<id>).
  `CREATE TABLE grammar_lessons (
     id TEXT PRIMARY KEY, level_id TEXT NOT NULL REFERENCES vocab_levels(id) ON DELETE CASCADE, sort INTEGER NOT NULL,
     title TEXT NOT NULL, structure TEXT NOT NULL DEFAULT '', explain_vi TEXT NOT NULL DEFAULT '', explain_ja TEXT NOT NULL DEFAULT '',
     examples TEXT NOT NULL DEFAULT '', mistakes_vi TEXT NOT NULL DEFAULT '', mistakes_ja TEXT NOT NULL DEFAULT '',
     exercises TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX grammar_lessons_level ON grammar_lessons(level_id, sort);
   CREATE TABLE readings (
     id TEXT PRIMARY KEY, level_id TEXT NOT NULL REFERENCES vocab_levels(id) ON DELETE CASCADE, sort INTEGER NOT NULL,
     title TEXT NOT NULL, emoji TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '',
     translation_vi TEXT NOT NULL DEFAULT '', translation_ja TEXT NOT NULL DEFAULT '', glossary TEXT NOT NULL DEFAULT '',
     note_vi TEXT NOT NULL DEFAULT '', note_ja TEXT NOT NULL DEFAULT '', grammar_ids TEXT NOT NULL DEFAULT '',
     questions TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX readings_level ON readings(level_id, sort);`,

  // 8: Anh-Anh. en_uk: từ/cách viết Anh-Anh nếu khác (flat, colour); ipa_uk: phiên âm Anh-Anh.
  //    ipa_sounds.symbol_uk: ký hiệu Anh-Anh nếu khác; accent: '' = cả hai, 'us' = chỉ Anh-Mỹ, 'uk' = chỉ Anh-Anh.
  `ALTER TABLE vocab_words ADD COLUMN en_uk TEXT NOT NULL DEFAULT '';
   ALTER TABLE vocab_words ADD COLUMN ipa_uk TEXT NOT NULL DEFAULT '';
   ALTER TABLE ipa_sounds ADD COLUMN symbol_uk TEXT NOT NULL DEFAULT '';
   ALTER TABLE ipa_sounds ADD COLUMN accent TEXT NOT NULL DEFAULT '';`,

  // 9: tình huống cho trò "Bé nói gì nhỉ?" của khu bé: JSON {emoji, text: {en, vi, ja, uk?}}
  `ALTER TABLE kid_objects ADD COLUMN scene TEXT;`,

  // 10: hội thoại nghe (khu người lớn). lines: mỗi dòng "Tên: câu tiếng Anh | dịch Việt | dịch Nhật";
  //     voices: "Tên=f, Tên=m" (giọng nữ / nam); questions: cùng cách viết với bài tập ngữ pháp.
  `CREATE TABLE dialogues (
     id TEXT PRIMARY KEY, level_id TEXT NOT NULL REFERENCES vocab_levels(id) ON DELETE CASCADE, sort INTEGER NOT NULL,
     title TEXT NOT NULL, emoji TEXT NOT NULL DEFAULT '', voices TEXT NOT NULL DEFAULT '', lines TEXT NOT NULL DEFAULT '',
     questions TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX dialogues_level ON dialogues(level_id, sort);`,

  // 11: nhiệm vụ 5 phút mỗi ngày (người lớn) và thời gian chơi ở khu bé (trang tiến độ cả nhà).
  `CREATE TABLE daily_missions (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL,
     total INTEGER NOT NULL, correct INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user_id, day));
   CREATE TABLE kid_time (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL,
     minutes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day));`,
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
