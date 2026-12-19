import "server-only";
import { KID_CATEGORIES, MORE_PACK, SCENE_PACK, type KidCategory, type KidObject, type KidScene, type Tri } from "@/content/kids";
import { db, tx } from "./db";

/**
 * Nội dung khu bé trong cơ sở dữ liệu (sửa ở trang Quản lý → Nội dung khu bé).
 * Lần đầu chạy: chép nội dung mặc định từ src/content/kids.ts vào.
 */

type CatRow = { id: string; sort: number; name: string; emoji: string; image: string | null; color: string; ask: string; hidden: number };
type ObjRow = {
  id: string;
  category_id: string;
  sort: number;
  name: string;
  emoji: string;
  image: string | null;
  sound: string | null;
  q: string | null;
  say: string | null;
  hidden: number;
  video: string | null;
  youtube: string | null;
  display: string;
  scene: string | null;
};

const json = (v: unknown) => (v == null ? null : JSON.stringify(v));

function ensureSeeded() {
  const d = db();
  const done = d.prepare("SELECT value FROM app_meta WHERE key = 'kid_content_seeded'").get();
  if (done) {
    addUkNames();
    addMorePack();
    addScenePack();
    return;
  }
  tx(() => {
    const insCat = d.prepare("INSERT OR IGNORE INTO kid_categories (id, sort, name, emoji, image, color, ask, hidden) VALUES (?, ?, ?, ?, NULL, ?, ?, 0)");
    const insObj = d.prepare(
      "INSERT OR IGNORE INTO kid_objects (id, category_id, sort, name, emoji, image, sound, q, say, hidden, scene) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, ?)",
    );
    KID_CATEGORIES.forEach((c, ci) => {
      insCat.run(c.id, ci, JSON.stringify(c.name), c.emoji, c.color, JSON.stringify(c.ask));
      c.objects.forEach((o, oi) => insObj.run(o.id, c.id, oi, JSON.stringify(o.name), o.emoji, json(o.sound), json(o.q), json(o.say), json(o.scene)));
    });
    d.prepare("INSERT INTO app_meta (key, value) VALUES ('kid_content_seeded', ?)").run(String(Date.now()));
    d.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES ('kid_content_uk', ?)").run(String(Date.now()));
    d.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)").run(`kid_pack:${MORE_PACK.id}`, String(Date.now()));
    d.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)").run(`kid_pack:${SCENE_PACK.id}`, String(Date.now()));
  });
}

/** Một lần: thêm tình huống mặc định cho đồ vật chưa có tình huống */
function addScenePack() {
  const d = db();
  const key = `kid_pack:${SCENE_PACK.id}`;
  if (d.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(key)) return;
  tx(() => {
    const upd = d.prepare("UPDATE kid_objects SET scene = ? WHERE id = ? AND scene IS NULL");
    for (const [id, sc] of Object.entries(SCENE_PACK.scenes)) upd.run(JSON.stringify(sc), id);
    d.prepare("INSERT INTO app_meta (key, value) VALUES (?, ?)").run(key, String(Date.now()));
  });
}

/**
 * Một lần: chép gói bổ sung (src/content/kids-more.ts) vào nội dung đã có.
 * Chỉ thêm: danh mục mới vào cuối danh sách, từ mới vào cuối danh mục cũ. Không ghi đè phần đã sửa;
 * danh mục cũ đã bị xóa thì bỏ qua từ mới của danh mục đó.
 */
function addMorePack() {
  const d = db();
  const key = `kid_pack:${MORE_PACK.id}`;
  if (d.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(key)) return;
  tx(() => {
    const insCat = d.prepare("INSERT OR IGNORE INTO kid_categories (id, sort, name, emoji, image, color, ask, hidden) VALUES (?, ?, ?, ?, NULL, ?, ?, 0)");
    const insObj = d.prepare(
      "INSERT OR IGNORE INTO kid_objects (id, category_id, sort, name, emoji, image, sound, q, say, hidden, scene) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, ?)",
    );
    const catExists = d.prepare("SELECT 1 FROM kid_categories WHERE id = ?");
    const maxObj = d.prepare("SELECT COALESCE(MAX(sort), -1) AS m FROM kid_objects WHERE category_id = ?");
    let sort = (d.prepare("SELECT COALESCE(MAX(sort), -1) AS m FROM kid_categories").get() as { m: number }).m + 1;
    const newCats = new Set(MORE_PACK.categories);
    const newObjs = new Set(MORE_PACK.objects);
    for (const c of KID_CATEGORIES) {
      if (newCats.has(c.id)) {
        if (catExists.get(c.id)) continue;
        insCat.run(c.id, sort++, JSON.stringify(c.name), c.emoji, c.color, JSON.stringify(c.ask));
        c.objects.forEach((o, oi) => insObj.run(o.id, c.id, oi, JSON.stringify(o.name), o.emoji, json(o.sound), json(o.q), json(o.say), json(o.scene)));
        continue;
      }
      if (!catExists.get(c.id)) continue;
      for (const o of c.objects) {
        if (!newObjs.has(o.id)) continue;
        const next = (maxObj.get(c.id) as { m: number }).m + 1;
        insObj.run(o.id, c.id, next, JSON.stringify(o.name), o.emoji, json(o.sound), json(o.q), json(o.say), json(o.scene));
      }
    }
    d.prepare("INSERT INTO app_meta (key, value) VALUES (?, ?)").run(key, String(Date.now()));
  });
}

/** Một lần: thêm tên Anh-Anh (cho Lily) vào nội dung đã có, nếu tên tiếng Anh chưa bị sửa */
function addUkNames() {
  const d = db();
  if (d.prepare("SELECT 1 FROM app_meta WHERE key = 'kid_content_uk'").get()) return;
  tx(() => {
    const get = d.prepare("SELECT name, q FROM kid_objects WHERE id = ?");
    const set = d.prepare("UPDATE kid_objects SET name = ?, q = ? WHERE id = ?");
    for (const c of KID_CATEGORIES)
      for (const o of c.objects) {
        if (!o.name.uk && !o.q?.uk) continue;
        const r = get.get(o.id) as { name: string; q: string | null } | undefined;
        if (!r) continue;
        const name = JSON.parse(r.name) as Tri;
        const q = r.q ? (JSON.parse(r.q) as Tri) : null;
        if (o.name.uk && !name.uk && name.en === o.name.en) name.uk = o.name.uk;
        if (o.q?.uk && q && !q.uk && q.en === o.q.en) q.uk = o.q.uk;
        set.run(JSON.stringify(name), q ? JSON.stringify(q) : null, o.id);
      }
    d.prepare("INSERT INTO app_meta (key, value) VALUES ('kid_content_uk', ?)").run(String(Date.now()));
  });
}

function toObject(r: ObjRow): KidObject {
  const o: KidObject = { id: r.id, name: JSON.parse(r.name), emoji: r.emoji, image: r.image, hidden: !!r.hidden };
  if (r.sound) o.sound = JSON.parse(r.sound);
  if (r.q) o.q = JSON.parse(r.q);
  if (r.say) o.say = JSON.parse(r.say);
  if (r.scene) o.scene = JSON.parse(r.scene);
  o.video = r.video;
  o.youtube = r.youtube;
  o.display = r.display === "video" && r.video ? "video" : r.display === "youtube" && r.youtube ? "youtube" : "image";
  return o;
}

/** Danh mục kèm đồ vật. includeHidden: cho trang quản lý (khu bé chỉ thấy phần đang hiện). */
export function listKidCategories({ includeHidden = false } = {}): KidCategory[] {
  ensureSeeded();
  const cats = db().prepare(`SELECT * FROM kid_categories ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as CatRow[];
  const objs = db().prepare(`SELECT * FROM kid_objects ${includeHidden ? "" : "WHERE hidden = 0"} ORDER BY sort, id`).all() as ObjRow[];
  const byCat = new Map<string, KidObject[]>();
  for (const r of objs) {
    const list = byCat.get(r.category_id) ?? [];
    list.push(toObject(r));
    byCat.set(r.category_id, list);
  }
  return cats.map((c) => ({
    id: c.id,
    name: JSON.parse(c.name),
    emoji: c.emoji,
    image: c.image,
    color: c.color,
    ask: JSON.parse(c.ask),
    hidden: !!c.hidden,
    objects: byCat.get(c.id) ?? [],
  }));
}

export function getKidCategory(id: string, { includeHidden = false } = {}): KidCategory | undefined {
  return listKidCategories({ includeHidden }).find((c) => c.id === id);
}

export function getKidObject(id: string, { includeHidden = false } = {}): { category: KidCategory; object: KidObject } | undefined {
  for (const c of listKidCategories({ includeHidden })) {
    const o = c.objects.find((x) => x.id === id);
    if (o) return { category: c, object: o };
  }
  return undefined;
}

// ── Sửa nội dung (trang quản lý) ─────────────────────────────────────────────

export type CategoryInput = { name: Tri; emoji: string; color: string; ask: Tri; hidden: boolean };
export type ObjectInput = { name: Tri; emoji: string; sound: Tri | null; q: Tri | null; say: Partial<Tri> | null; hidden: boolean; scene: KidScene | null };

/** Tạo id dễ đọc từ tên tiếng Anh, không trùng */
export function makeId(base: string, taken: (id: string) => boolean): string {
  const slug =
    base
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 30) || "item";
  let id = slug;
  for (let i = 2; taken(id); i++) id = `${slug}-${i}`;
  return id;
}

export function createCategory(input: CategoryInput): string {
  ensureSeeded();
  const d = db();
  const id = makeId(input.name.en, (x) => !!d.prepare("SELECT 1 FROM kid_categories WHERE id = ?").get(x));
  const { m } = d.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS m FROM kid_categories").get() as { m: number };
  d.prepare("INSERT INTO kid_categories (id, sort, name, emoji, image, color, ask, hidden) VALUES (?, ?, ?, ?, NULL, ?, ?, ?)").run(
    id,
    m,
    JSON.stringify(input.name),
    input.emoji,
    input.color,
    JSON.stringify(input.ask),
    input.hidden ? 1 : 0,
  );
  return id;
}

export function updateCategory(id: string, input: CategoryInput) {
  db()
    .prepare("UPDATE kid_categories SET name = ?, emoji = ?, color = ?, ask = ?, hidden = ? WHERE id = ?")
    .run(JSON.stringify(input.name), input.emoji, input.color, JSON.stringify(input.ask), input.hidden ? 1 : 0, id);
}

export function deleteCategory(id: string): string[] {
  const images = collectImages("SELECT image FROM kid_objects WHERE category_id = ? UNION SELECT image FROM kid_categories WHERE id = ?", id, id);
  db().prepare("DELETE FROM kid_categories WHERE id = ?").run(id);
  return images;
}

export function createObject(categoryId: string, input: ObjectInput): string {
  const d = db();
  const id = `${categoryId}.${makeId(input.name.en, (x) => !!d.prepare("SELECT 1 FROM kid_objects WHERE id = ?").get(`${categoryId}.${x}`))}`;
  const { m } = d.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS m FROM kid_objects WHERE category_id = ?").get(categoryId) as { m: number };
  d.prepare("INSERT INTO kid_objects (id, category_id, sort, name, emoji, image, sound, q, say, hidden, scene) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?)").run(
    id,
    categoryId,
    m,
    JSON.stringify(input.name),
    input.emoji,
    json(input.sound),
    json(input.q),
    json(input.say),
    input.hidden ? 1 : 0,
    json(input.scene),
  );
  return id;
}

export function updateObject(id: string, input: ObjectInput) {
  db()
    .prepare("UPDATE kid_objects SET name = ?, emoji = ?, sound = ?, q = ?, say = ?, hidden = ?, scene = ? WHERE id = ?")
    .run(JSON.stringify(input.name), input.emoji, json(input.sound), json(input.q), json(input.say), input.hidden ? 1 : 0, json(input.scene), id);
}

export function deleteObject(id: string): string[] {
  const images = collectImages("SELECT image FROM kid_objects WHERE id = ?", id);
  db().prepare("DELETE FROM kid_objects WHERE id = ?").run(id);
  return images;
}

/** Video tải lên của các đồ vật (để xóa file khi xóa đồ vật hoặc danh mục) */
export function videosOf(where: { categoryId?: string; objectId?: string }): string[] {
  const rows = where.objectId
    ? db().prepare("SELECT video FROM kid_objects WHERE id = ?").all(where.objectId)
    : db().prepare("SELECT video FROM kid_objects WHERE category_id = ?").all(where.categoryId ?? "");
  return (rows as { video: string | null }[]).map((r) => r.video).filter((x): x is string => !!x);
}

/** Đặt video tải lên (null = bỏ). Trả về file cũ để xóa. */
export function setVideo(id: string, video: string | null): string | null {
  const old = db().prepare("SELECT video FROM kid_objects WHERE id = ?").get(id) as { video: string | null } | undefined;
  db()
    .prepare(`UPDATE kid_objects SET video = ?, display = CASE WHEN ? IS NOT NULL THEN 'video' WHEN display = 'video' THEN 'image' ELSE display END WHERE id = ?`)
    .run(video, video, id);
  return old?.video ?? null;
}

export function setYoutube(id: string, youtube: string | null) {
  db()
    .prepare(`UPDATE kid_objects SET youtube = ?, display = CASE WHEN ? IS NOT NULL THEN 'youtube' WHEN display = 'youtube' THEN 'image' ELSE display END WHERE id = ?`)
    .run(youtube, youtube, id);
}

export function setDisplay(id: string, display: "image" | "video" | "youtube") {
  db().prepare("UPDATE kid_objects SET display = ? WHERE id = ?").run(display, id);
}

/** Đặt ảnh (hoặc null = dùng lại emoji). Trả về ảnh cũ để xóa nếu không còn dùng. */
export function setImage(kind: "category" | "object", id: string, image: string | null): string | null {
  const table = kind === "category" ? "kid_categories" : "kid_objects";
  const old = db().prepare(`SELECT image FROM ${table} WHERE id = ?`).get(id) as { image: string | null } | undefined;
  db().prepare(`UPDATE ${table} SET image = ? WHERE id = ?`).run(image, id);
  return old?.image ?? null;
}

/** Ảnh còn được dùng ở đâu không */
export function imageInUse(file: string): boolean {
  return !!db().prepare("SELECT 1 FROM kid_objects WHERE image = ? UNION SELECT 1 FROM kid_categories WHERE image = ?").get(file, file);
}

/** Đổi chỗ với mục trước/sau (dir = -1 lên, 1 xuống) */
export function move(kind: "category" | "object", id: string, dir: -1 | 1) {
  const d = db();
  tx(() => {
    const list =
      kind === "category"
        ? (d.prepare("SELECT id FROM kid_categories ORDER BY sort, id").all() as { id: string }[])
        : (d
            .prepare("SELECT id FROM kid_objects WHERE category_id = (SELECT category_id FROM kid_objects WHERE id = ?) ORDER BY sort, id")
            .all(id) as { id: string }[]);
    const ids = list.map((r) => r.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const upd = d.prepare(`UPDATE ${kind === "category" ? "kid_categories" : "kid_objects"} SET sort = ? WHERE id = ?`);
    ids.forEach((x, k) => upd.run(k, x));
  });
}

function collectImages(sql: string, ...args: string[]): string[] {
  return (db().prepare(sql).all(...args) as { image: string | null }[]).map((r) => r.image).filter((x): x is string => !!x);
}

/** Sắp xếp lại theo danh sách id (kéo thả ở trang quản lý). Danh sách phải đủ và đúng các id hiện có. */
export function reorder(kind: "category" | "object", ids: string[]): boolean {
  const d = db();
  const table = kind === "category" ? "kid_categories" : "kid_objects";
  return tx(() => {
    const current =
      kind === "category"
        ? (d.prepare("SELECT id FROM kid_categories").all() as { id: string }[])
        : (d.prepare("SELECT id FROM kid_objects WHERE category_id = (SELECT category_id FROM kid_objects WHERE id = ?)").all(ids[0] ?? "") as { id: string }[]);
    const have = new Set(current.map((r) => r.id));
    if (have.size !== ids.length || new Set(ids).size !== ids.length || ids.some((x) => !have.has(x))) return false;
    const upd = d.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
    ids.forEach((x, k) => upd.run(k, x));
    return true;
  });
}
