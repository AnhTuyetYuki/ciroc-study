"use server";

import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LANGS, specialPicture, twemojiFile, type Tri } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import {
  createCategory,
  createObject,
  deleteCategory,
  deleteObject,
  getKidCategory,
  getKidObject,
  imageInUse,
  move,
  setDisplay,
  setImage,
  setVideo,
  setYoutube,
  updateCategory,
  updateObject,
  type CategoryInput,
  type ObjectInput,
  reorder,
  videosOf,
} from "@/lib/kid-content";
import { deleteImage, deleteVideo, saveImage, sniffImage } from "@/lib/media";
import { youtubeId } from "@/lib/youtube";
import { downloadPixabay, PIXABAY_TYPES, searchPixabay, type PixabayHit, type PixabayType } from "@/lib/pixabay";
import { ensureAudio, type AudioResult } from "@/lib/tts-server";
import { getT } from "@/lib/i18n-server";
import type { T } from "@/lib/i18n";

export type KidFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;
export type ImageResult = { error?: string; ok?: string };

async function adminT() {
  await requireAdmin();
  return getT();
}

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function readTri(f: FormData, prefix: string): Partial<Tri> {
  return Object.fromEntries(LANGS.map((l) => [l, str(f, `${prefix}_${l}`)]).filter(([, v]) => v)) as Partial<Tri>;
}

const LANG_NAME = { en: ["tiếng Anh", "英語", "English"], vi: ["tiếng Việt", "ベトナム語", "Vietnamese"], ja: ["tiếng Nhật", "日本語", "Japanese"] } as const;

/** Đủ 3 thứ tiếng, hoặc bỏ trống cả 3 (null) */
function fullOrNone(t: T, v: Partial<Tri>, label: string): Tri | null | string {
  const n = Object.keys(v).length;
  if (n === 0) return null;
  if (n < 3) return `${label}: ${t("điền đủ cả 3 thứ tiếng, hoặc bỏ trống cả 3.", "3言語すべて入力するか、すべて空欄にしてください。", "fill in all 3 languages, or leave all 3 blank.")}`;
  return v as Tri;
}

function checkEmoji(t: T, e: string): string | undefined {
  if (/^\[/.test(e.trim()))
    return specialPicture(e)
      ? undefined
      : t("Hình đặc biệt không đúng. Ví dụ: [num:11], [clock:1:30], [shape:oval], [cal:5].", "特別な画像の書き方が違います。例：[num:11]、[clock:1:30]、[shape:oval]、[cal:5]", "Special picture is not valid. Examples: [num:11], [clock:1:30], [shape:oval], [cal:5].");
  if (!e) return t("Hãy nhập một emoji (dùng khi chưa có ảnh).", "絵文字を入力してください（画像がないときに使用）。", "Enter an emoji (used when there is no picture).");
  if ([...e].length > 8) return t("Ô emoji chỉ nhập 1 emoji.", "絵文字欄には絵文字を1つだけ入力してください。", "Enter only one emoji.");
  const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "twemoji", twemojiFile(e));
  if (!fs.existsSync(file)) return t(`Emoji ${e} chưa có hình trong trang. Hãy chọn emoji khác (ví dụ một emoji đang dùng ở mục khác), hoặc cứ để emoji cũ và đổi ảnh ở bên dưới.`, `絵文字 ${e} の画像がこのサイトにありません。別の絵文字（ほかの項目で使っているものなど）を選ぶか、元の絵文字のまま下で画像を変更してください。`, `Emoji ${e} has no picture on this site. Choose another emoji (e.g. one used elsewhere), or keep the old one and change the picture below.`);
}

function allValues(f: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of f.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

function audioNote(t: T, r: AudioResult): string {
  if (r.error) return ` ${t("Giọng AI", "AI 音声", "AI voice")}: ${r.error}`;
  if (r.created) return ` ${t(`Đã tạo ${r.created} câu giọng AI mới.`, `新しい AI 音声を ${r.created} 文作成しました。`, `Made ${r.created} new AI voice lines.`)}`;
  return "";
}

function refresh() {
  revalidatePath("/", "layout");
}

// ── Danh mục ────────────────────────────────────────────────────────────────

export async function saveCategory(_p: KidFormState, f: FormData): Promise<KidFormState> {
  const t = await adminT();
  const id = str(f, "id");
  const values = allValues(f);
  const name = readTri(f, "name");
  const ask = readTri(f, "ask");
  const emoji = str(f, "emoji");
  const color = str(f, "color");
  const err =
    (Object.keys(name).length < 3 ? t("Tên danh mục: điền đủ cả 3 thứ tiếng.", "カテゴリー名：3言語すべて入力してください。", "Category name: fill in all 3 languages.") : undefined) ??
    checkEmoji(t, emoji) ??
    (/^#[0-9a-f]{6}$/i.test(color) ? undefined : t("Màu nền không hợp lệ.", "背景色が正しくありません。", "Invalid background colour.")) ??
    (Object.keys(ask).length < 3 ? t("Câu hỏi trò chơi: điền đủ cả 3 thứ tiếng.", "ゲームの質問：3言語すべて入力してください。", "Game question: fill in all 3 languages.") : undefined) ??
    LANGS.map((l) => (/\{name\}/i.test(ask[l] ?? "") ? undefined : t(`Câu hỏi ${LANG_NAME[l][0]} cần có chỗ {name} để điền tên đồ vật.`, `${LANG_NAME[l][1]}の質問には、ものの名前が入る {name} が必要です。`, `The ${LANG_NAME[l][2]} question needs {name} where the object’s name goes.`))).find(Boolean);
  if (err) return { error: err, values };
  const input: CategoryInput = { name: name as Tri, emoji, color, ask: ask as Tri, hidden: f.get("hidden") === "on" };
  if (!id) {
    const newId = createCategory(input);
    refresh();
    redirect(`/admin/kids/${newId}`);
  }
  if (!getKidCategory(id, { includeHidden: true })) return { error: t("Không tìm thấy danh mục.", "カテゴリーが見つかりません。", "Category not found.") };
  updateCategory(id, input);
  refresh();
  const audio = await ensureAudio();
  return { ok: t("Đã lưu.", "保存しました。", "Saved.") + audioNote(t, audio) };
}

export async function removeCategory(f: FormData) {
  await requireAdmin();
  const videos = videosOf({ categoryId: str(f, "id") });
  for (const img of deleteCategory(str(f, "id"))) if (!imageInUse(img)) deleteImage(img);
  videos.forEach(deleteVideo);
  refresh();
  redirect("/admin/kids");
}

// ── Đồ vật ──────────────────────────────────────────────────────────────────

export async function saveObject(_p: KidFormState, f: FormData): Promise<KidFormState> {
  const t = await adminT();
  const id = str(f, "id");
  const categoryId = str(f, "categoryId");
  const values = allValues(f);
  const cat = getKidCategory(categoryId, { includeHidden: true });
  if (!cat) return { error: t("Không tìm thấy danh mục.", "カテゴリーが見つかりません。", "Category not found.") };
  const name = readTri(f, "name");
  const emoji = str(f, "emoji");
  // Tiếng kêu: điền ngôn ngữ nào thì bạn đó kêu; bỏ trống ngôn ngữ nào thì bạn đó không hiện nút tiếng kêu
  const soundIn = readTri(f, "sound");
  const sound: Tri | null = Object.keys(soundIn).length ? { en: soundIn.en ?? "", vi: soundIn.vi ?? "", ja: soundIn.ja ?? "" } : null;
  const q = fullOrNone(t, readTri(f, "q"), t("Câu hỏi riêng", "個別の質問", "Own question"));
  const say = readTri(f, "say");
  // Tình huống (trò "Bé nói gì nhỉ?"): cần hình; câu kể bỏ trống ngôn ngữ nào thì bạn đó chỉ hỏi "Bé nói gì nhỉ?"
  const sceneEmoji = str(f, "scene_emoji");
  const sceneIn = readTri(f, "scene");
  const sceneUk = str(f, "scene_uk");
  const err =
    (Object.keys(name).length < 3 ? t("Tên: điền đủ cả 3 thứ tiếng.", "名前：3言語すべて入力してください。", "Name: fill in all 3 languages.") : undefined) ??
    checkEmoji(t, emoji) ??
    (sceneEmoji ? checkEmoji(t, sceneEmoji) : Object.keys(sceneIn).length ? t("Tình huống: hãy nhập hình tình huống.", "場面：場面の画像を入力してください。", "Situation: enter a situation picture.") : undefined) ??
    (typeof q === "string" ? q : undefined);
  if (err) return { error: err, values };
  const nameUk = str(f, "name_uk");
  const qUk = str(f, "q_uk");
  if (nameUk && nameUk !== name.en) name.uk = nameUk;
  if (q && typeof q !== "string" && qUk && qUk !== q.en) q.uk = qUk;
  const input: ObjectInput = {
    name: name as Tri,
    emoji,
    sound,
    q: q as Tri | null,
    say: Object.keys(say).length ? say : null,
    hidden: f.get("hidden") === "on",
    scene: sceneEmoji
      ? { emoji: sceneEmoji, text: { en: sceneIn.en ?? "", vi: sceneIn.vi ?? "", ja: sceneIn.ja ?? "", ...(sceneUk && sceneUk !== sceneIn.en ? { uk: sceneUk } : {}) } }
      : null,
  };
  if (!id) {
    const newId = createObject(categoryId, input);
    refresh();
    await ensureAudio();
    redirect(`/admin/kids/${categoryId}/${encodeURIComponent(newId)}`);
  }
  if (!getKidObject(id, { includeHidden: true })) return { error: t("Không tìm thấy đồ vật.", "ものが見つかりません。", "Object not found.") };
  updateObject(id, input);
  refresh();
  const audio = await ensureAudio();
  return { ok: t("Đã lưu.", "保存しました。", "Saved.") + audioNote(t, audio) };
}

export async function removeObject(f: FormData) {
  await requireAdmin();
  const categoryId = str(f, "categoryId");
  const videos = videosOf({ objectId: str(f, "id") });
  for (const img of deleteObject(str(f, "id"))) if (!imageInUse(img)) deleteImage(img);
  videos.forEach(deleteVideo);
  refresh();
  redirect(`/admin/kids/${categoryId}`);
}

export async function moveItem(f: FormData) {
  await requireAdmin();
  const kind = str(f, "kind") === "category" ? "category" : "object";
  move(kind, str(f, "id"), str(f, "dir") === "up" ? -1 : 1);
  refresh();
}

/** Kéo thả: lưu thứ tự mới */
export async function reorderItems(kind: "category" | "object", ids: string[]): Promise<{ error?: string }> {
  const t = await adminT();
  if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string") || !reorder(kind === "category" ? "category" : "object", ids))
    return { error: t("Không lưu được thứ tự, hãy tải lại trang.", "並び順を保存できませんでした。ページを再読み込みしてください。", "Could not save the order, please reload the page.") };
  refresh();
  return {};
}

// ── Giọng AI ────────────────────────────────────────────────────────────────

export async function generateMissingAudio(): Promise<{ ok?: string; error?: string }> {
  const t = await adminT();
  const r = await ensureAudio(300);
  refresh();
  if (r.error) return { error: (r.created ? t(`Đã tạo ${r.created} câu. `, `${r.created} 文作成しました。`, `Made ${r.created} lines. `) : "") + r.error };
  if (!r.created) return { ok: t("Mọi câu đã có giọng AI.", "すべての文に AI 音声があります。", "Every line already has an AI voice.") };
  return { ok: t(`Đã tạo ${r.created} câu giọng AI.`, `AI 音声を ${r.created} 文作成しました。`, `Made ${r.created} AI voice lines.`) + (r.missing ? " " + t(`Còn ${r.missing} câu, bấm lại để tạo tiếp.`, `残り ${r.missing} 文。もう一度押すと続きを作成します。`, `${r.missing} left, press again to continue.`) : "") };
}

// ── Ảnh ─────────────────────────────────────────────────────────────────────

type Kind = "category" | "object";

function targetExists(kind: Kind, id: string) {
  return kind === "category" ? !!getKidCategory(id, { includeHidden: true }) : !!getKidObject(id, { includeHidden: true });
}

function applyImage(kind: Kind, id: string, file: string | null) {
  const old = setImage(kind, id, file);
  if (old && old !== file && !imageInUse(old)) deleteImage(old);
  refresh();
}

export async function searchImages(q: string, type: PixabayType, page: number): Promise<{ hits?: PixabayHit[]; total?: number; error?: string }> {
  const t = await adminT();
  if (!q.trim()) return { error: t("Hãy nhập từ khóa (tiếng Anh).", "キーワード（英語）を入力してください。", "Enter a keyword (in English).") };
  if (!PIXABAY_TYPES.includes(type)) type = "vector";
  try {
    return await searchPixabay(q.trim(), type, Math.max(1, Math.min(20, Math.floor(page) || 1)));
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function choosePixabayImage(kind: Kind, id: string, hitId: number): Promise<ImageResult> {
  const t = await adminT();
  if (!targetExists(kind, id)) return { error: t("Không tìm thấy mục này.", "この項目が見つかりません。", "Item not found.") };
  try {
    const { data } = await downloadPixabay(Number(hitId));
    const ext = sniffImage(data);
    if (!ext) return { error: t("File tải về không phải ảnh.", "ダウンロードしたファイルは画像ではありません。", "The downloaded file is not an image.") };
    applyImage(kind, id, saveImage(data, ext));
    return { ok: t("Đã đổi ảnh.", "画像を変更しました。", "Picture changed.") };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function uploadImage(f: FormData): Promise<ImageResult> {
  const t = await adminT();
  const kind: Kind = str(f, "kind") === "category" ? "category" : "object";
  const id = str(f, "id");
  const file = f.get("file");
  if (!targetExists(kind, id)) return { error: t("Không tìm thấy mục này.", "この項目が見つかりません。", "Item not found.") };
  if (!(file instanceof File) || !file.size) return { error: t("Hãy chọn một ảnh.", "画像を選んでください。", "Choose a picture.") };
  const data = Buffer.from(await file.arrayBuffer());
  const ext = sniffImage(data);
  if (!ext) return { error: t("File này không phải ảnh PNG, JPG, WEBP hoặc GIF.", "PNG・JPG・WEBP・GIF の画像ではありません。", "This is not a PNG, JPG, WEBP or GIF image.") };
  applyImage(kind, id, saveImage(data, ext));
  return { ok: t("Đã đổi ảnh.", "画像を変更しました。", "Picture changed.") };
}

export async function clearImage(kind: Kind, id: string): Promise<ImageResult> {
  const t = await adminT();
  if (!targetExists(kind, id)) return { error: t("Không tìm thấy mục này.", "この項目が見つかりません。", "Item not found.") };
  applyImage(kind, id, null);
  return { ok: t("Đã dùng lại emoji.", "絵文字に戻しました。", "Back to the emoji.") };
}

// ── Video ───────────────────────────────────────────────────────────────────
// (tải file video lên: route /upload/video, vì server action giới hạn 4 MB)

export async function saveYoutube(id: string, link: string): Promise<ImageResult> {
  const t = await adminT();
  if (!getKidObject(id, { includeHidden: true })) return { error: t("Không tìm thấy đồ vật.", "ものが見つかりません。", "Object not found.") };
  const yt = youtubeId(link);
  if (!yt) return { error: t("Link YouTube không đúng. Ví dụ: https://www.youtube.com/watch?v=… hoặc https://youtu.be/…", "YouTube のリンクが正しくありません。例：https://www.youtube.com/watch?v=… または https://youtu.be/…", "Invalid YouTube link. E.g. https://www.youtube.com/watch?v=… or https://youtu.be/…") };
  setYoutube(id, yt);
  refresh();
  return { ok: t("Đã gắn video YouTube.", "YouTube 動画を設定しました。", "YouTube video added.") };
}

export async function clearVideo(id: string, which: "video" | "youtube"): Promise<ImageResult> {
  const t = await adminT();
  if (!getKidObject(id, { includeHidden: true })) return { error: t("Không tìm thấy đồ vật.", "ものが見つかりません。", "Object not found.") };
  if (which === "video") deleteVideo(setVideo(id, null));
  else setYoutube(id, null);
  refresh();
  return { ok: which === "video" ? t("Đã xóa video.", "動画を削除しました。", "Video deleted.") : t("Đã bỏ link YouTube.", "YouTube のリンクを外しました。", "YouTube link removed.") };
}

export async function chooseDisplay(id: string, display: string): Promise<ImageResult> {
  const t = await adminT();
  const found = getKidObject(id, { includeHidden: true });
  if (!found) return { error: t("Không tìm thấy đồ vật.", "ものが見つかりません。", "Object not found.") };
  const o = found.object;
  if (display === "video" && !o.video) return { error: t("Chưa có video tải lên.", "アップロードした動画がありません。", "No uploaded video yet.") };
  if (display === "youtube" && !o.youtube) return { error: t("Chưa có link YouTube.", "YouTube のリンクがありません。", "No YouTube link yet.") };
  setDisplay(id, display === "video" || display === "youtube" ? display : "image");
  refresh();
  return { ok: t("Đã đổi.", "変更しました。", "Changed.") };
}
