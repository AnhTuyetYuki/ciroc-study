"use server";

import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LANGS, twemojiFile, type Tri } from "@/content/kids";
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
  videosOf,
} from "@/lib/kid-content";
import { deleteImage, deleteVideo, saveImage, sniffImage } from "@/lib/media";
import { youtubeId } from "@/lib/youtube";
import { downloadPixabay, PIXABAY_TYPES, searchPixabay, type PixabayHit, type PixabayType } from "@/lib/pixabay";
import { ensureAudio, type AudioResult } from "@/lib/tts-server";

export type KidFormState = { error?: string; ok?: string; values?: Record<string, string> } | null;
export type ImageResult = { error?: string; ok?: string };

async function requireAdmin() {
  return (await requireUser(["admin"])).user;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function readTri(f: FormData, prefix: string): Partial<Tri> {
  return Object.fromEntries(LANGS.map((l) => [l, str(f, `${prefix}_${l}`)]).filter(([, v]) => v)) as Partial<Tri>;
}

const LANG_NAME = { en: "tiếng Anh", vi: "tiếng Việt", ja: "tiếng Nhật" } as const;

/** Đủ 3 thứ tiếng, hoặc bỏ trống cả 3 (null) */
function fullOrNone(t: Partial<Tri>, label: string): Tri | null | string {
  const n = Object.keys(t).length;
  if (n === 0) return null;
  if (n < 3) return `${label}: điền đủ cả 3 thứ tiếng, hoặc bỏ trống cả 3.`;
  return t as Tri;
}

function checkEmoji(e: string): string | undefined {
  if (!e) return "Hãy nhập một emoji (dùng khi chưa có ảnh).";
  if ([...e].length > 8) return "Ô emoji chỉ nhập 1 emoji.";
  const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "twemoji", twemojiFile(e));
  if (!fs.existsSync(file)) return `Emoji ${e} chưa có hình trong trang. Hãy chọn emoji khác (ví dụ một emoji đang dùng ở mục khác), hoặc cứ để emoji cũ và đổi ảnh ở bên dưới.`;
}

function allValues(f: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of f.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

function audioNote(r: AudioResult): string {
  if (r.error) return ` Giọng AI: ${r.error}`;
  if (r.created) return ` Đã tạo ${r.created} câu giọng AI mới.`;
  return "";
}

function refresh() {
  revalidatePath("/", "layout");
}

// ── Danh mục ────────────────────────────────────────────────────────────────

export async function saveCategory(_p: KidFormState, f: FormData): Promise<KidFormState> {
  await requireAdmin();
  const id = str(f, "id");
  const values = allValues(f);
  const name = readTri(f, "name");
  const ask = readTri(f, "ask");
  const emoji = str(f, "emoji");
  const color = str(f, "color");
  const err =
    (Object.keys(name).length < 3 ? "Tên danh mục: điền đủ cả 3 thứ tiếng." : undefined) ??
    checkEmoji(emoji) ??
    (/^#[0-9a-f]{6}$/i.test(color) ? undefined : "Màu nền không hợp lệ.") ??
    (Object.keys(ask).length < 3 ? "Câu hỏi trò chơi: điền đủ cả 3 thứ tiếng." : undefined) ??
    LANGS.map((l) => (/\{name\}/i.test(ask[l] ?? "") ? undefined : `Câu hỏi ${LANG_NAME[l]} cần có chỗ {name} để điền tên đồ vật.`)).find(Boolean);
  if (err) return { error: err, values };
  const input: CategoryInput = { name: name as Tri, emoji, color, ask: ask as Tri, hidden: f.get("hidden") === "on" };
  if (!id) {
    const newId = createCategory(input);
    refresh();
    redirect(`/admin/kids/${newId}`);
  }
  if (!getKidCategory(id, { includeHidden: true })) return { error: "Không tìm thấy danh mục." };
  updateCategory(id, input);
  refresh();
  const audio = await ensureAudio();
  return { ok: "Đã lưu." + audioNote(audio) };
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
  await requireAdmin();
  const id = str(f, "id");
  const categoryId = str(f, "categoryId");
  const values = allValues(f);
  const cat = getKidCategory(categoryId, { includeHidden: true });
  if (!cat) return { error: "Không tìm thấy danh mục." };
  const name = readTri(f, "name");
  const emoji = str(f, "emoji");
  const sound = fullOrNone(readTri(f, "sound"), "Tiếng kêu");
  const q = fullOrNone(readTri(f, "q"), "Câu hỏi riêng");
  const say = readTri(f, "say");
  const err =
    (Object.keys(name).length < 3 ? "Tên: điền đủ cả 3 thứ tiếng." : undefined) ??
    checkEmoji(emoji) ??
    (typeof sound === "string" ? sound : undefined) ??
    (typeof q === "string" ? q : undefined);
  if (err) return { error: err, values };
  const nameUk = str(f, "name_uk");
  const qUk = str(f, "q_uk");
  if (nameUk && nameUk !== name.en) name.uk = nameUk;
  if (q && typeof q !== "string" && qUk && qUk !== q.en) q.uk = qUk;
  const input: ObjectInput = {
    name: name as Tri,
    emoji,
    sound: sound as Tri | null,
    q: q as Tri | null,
    say: Object.keys(say).length ? say : null,
    hidden: f.get("hidden") === "on",
  };
  if (!id) {
    const newId = createObject(categoryId, input);
    refresh();
    await ensureAudio();
    redirect(`/admin/kids/${categoryId}/${encodeURIComponent(newId)}`);
  }
  if (!getKidObject(id, { includeHidden: true })) return { error: "Không tìm thấy đồ vật." };
  updateObject(id, input);
  refresh();
  const audio = await ensureAudio();
  return { ok: "Đã lưu." + audioNote(audio) };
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

// ── Giọng AI ────────────────────────────────────────────────────────────────

export async function generateMissingAudio(): Promise<{ ok?: string; error?: string }> {
  await requireAdmin();
  const r = await ensureAudio(300);
  refresh();
  if (r.error) return { error: (r.created ? `Đã tạo ${r.created} câu. ` : "") + r.error };
  if (!r.created) return { ok: "Mọi câu đã có giọng AI." };
  return { ok: `Đã tạo ${r.created} câu giọng AI.` + (r.missing ? ` Còn ${r.missing} câu, bấm lại để tạo tiếp.` : "") };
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
  await requireAdmin();
  if (!q.trim()) return { error: "Hãy nhập từ khóa (tiếng Anh)." };
  if (!PIXABAY_TYPES.includes(type)) type = "vector";
  try {
    return await searchPixabay(q.trim(), type, Math.max(1, Math.min(20, Math.floor(page) || 1)));
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function choosePixabayImage(kind: Kind, id: string, hitId: number): Promise<ImageResult> {
  await requireAdmin();
  if (!targetExists(kind, id)) return { error: "Không tìm thấy mục này." };
  try {
    const { data } = await downloadPixabay(Number(hitId));
    const ext = sniffImage(data);
    if (!ext) return { error: "File tải về không phải ảnh." };
    applyImage(kind, id, saveImage(data, ext));
    return { ok: "Đã đổi ảnh." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function uploadImage(f: FormData): Promise<ImageResult> {
  await requireAdmin();
  const kind: Kind = str(f, "kind") === "category" ? "category" : "object";
  const id = str(f, "id");
  const file = f.get("file");
  if (!targetExists(kind, id)) return { error: "Không tìm thấy mục này." };
  if (!(file instanceof File) || !file.size) return { error: "Hãy chọn một ảnh." };
  const data = Buffer.from(await file.arrayBuffer());
  const ext = sniffImage(data);
  if (!ext) return { error: "File này không phải ảnh PNG, JPG, WEBP hoặc GIF." };
  applyImage(kind, id, saveImage(data, ext));
  return { ok: "Đã đổi ảnh." };
}

export async function clearImage(kind: Kind, id: string): Promise<ImageResult> {
  await requireAdmin();
  if (!targetExists(kind, id)) return { error: "Không tìm thấy mục này." };
  applyImage(kind, id, null);
  return { ok: "Đã dùng lại emoji." };
}

// ── Video ───────────────────────────────────────────────────────────────────
// (tải file video lên: route /upload/video, vì server action giới hạn 4 MB)

export async function saveYoutube(id: string, link: string): Promise<ImageResult> {
  await requireAdmin();
  if (!getKidObject(id, { includeHidden: true })) return { error: "Không tìm thấy đồ vật." };
  const yt = youtubeId(link);
  if (!yt) return { error: "Link YouTube không đúng. Ví dụ: https://www.youtube.com/watch?v=… hoặc https://youtu.be/…" };
  setYoutube(id, yt);
  refresh();
  return { ok: "Đã gắn video YouTube." };
}

export async function clearVideo(id: string, which: "video" | "youtube"): Promise<ImageResult> {
  await requireAdmin();
  if (!getKidObject(id, { includeHidden: true })) return { error: "Không tìm thấy đồ vật." };
  if (which === "video") deleteVideo(setVideo(id, null));
  else setYoutube(id, null);
  refresh();
  return { ok: which === "video" ? "Đã xóa video." : "Đã bỏ link YouTube." };
}

export async function chooseDisplay(id: string, display: string): Promise<ImageResult> {
  await requireAdmin();
  const found = getKidObject(id, { includeHidden: true });
  if (!found) return { error: "Không tìm thấy đồ vật." };
  const o = found.object;
  if (display === "video" && !o.video) return { error: "Chưa có video tải lên." };
  if (display === "youtube" && !o.youtube) return { error: "Chưa có link YouTube." };
  setDisplay(id, display === "video" || display === "youtube" ? display : "image");
  refresh();
  return { ok: "Đã đổi." };
}
