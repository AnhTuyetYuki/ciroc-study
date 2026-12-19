import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { getKidObject, setVideo } from "@/lib/kid-content";
import { deleteVideo, sniffVideo, VIDEO_MAX_BYTES, videosDir } from "@/lib/media";
import { getT } from "@/lib/i18n-server";

/**
 * Tải video lên cho một đồ vật khu bé (trang quản lý). Thân request là nguyên file video.
 * Không đi qua server action (giới hạn 4 MB) và không qua proxy (proxy giữ thân request trong bộ nhớ),
 * nên ghi thẳng ra đĩa từng phần, dừng ngay khi quá giới hạn.
 */
export async function POST(req: Request) {
  const s = await getSession();
  const t = await getT();
  if (!s || s.user.role !== "admin") return Response.json({ error: t("Cần đăng nhập bằng tài khoản quản lý.", "管理者アカウントでログインしてください。", "Log in with an admin account.") }, { status: 403 });
  const id = new URL(req.url).searchParams.get("obj") ?? "";
  if (!getKidObject(id, { includeHidden: true })) return Response.json({ error: t("Không tìm thấy đồ vật.", "ものが見つかりません。", "Object not found.") }, { status: 404 });
  const mb = VIDEO_MAX_BYTES / 1024 / 1024;
  const tooBig = { error: t(`Video quá lớn (tối đa ${mb} MB). Hãy cắt ngắn hoặc giảm chất lượng video.`, `動画が大きすぎます（最大 ${mb} MB）。短くするか画質を下げてください。`, `The video is too large (max ${mb} MB). Trim it or lower the quality.`) };
  if (Number(req.headers.get("content-length") ?? 0) > VIDEO_MAX_BYTES) return Response.json(tooBig, { status: 413 });
  if (!req.body) return Response.json({ error: t("Chưa có file.", "ファイルがありません。", "No file.") }, { status: 400 });

  fs.mkdirSync(videosDir(), { recursive: true });
  const tmp = path.join(/*turbopackIgnore: true*/ videosDir(), `.upload-${randomUUID()}`);
  const out = fs.createWriteStream(tmp);
  let size = 0;
  let head = Buffer.alloc(0);
  try {
    const reader = req.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > VIDEO_MAX_BYTES) {
        await reader.cancel();
        throw Object.assign(new Error("too big"), { status: 413 });
      }
      if (head.length < 16) head = Buffer.concat([head, Buffer.from(value.subarray(0, 16))]);
      if (!out.write(value)) await new Promise((r) => out.once("drain", r));
    }
    await new Promise<void>((resolve, reject) => out.end((e?: Error | null) => (e ? reject(e) : resolve())));
    const ext = sniffVideo(head);
    if (!ext || size === 0) throw Object.assign(new Error("bad"), { status: 415 });
    const file = `${randomUUID()}.${ext}`;
    fs.renameSync(tmp, path.join(/*turbopackIgnore: true*/ videosDir(), file));
    deleteVideo(setVideo(id, file));
    revalidatePath("/", "layout");
    return Response.json({ ok: t("Đã tải video lên.", "動画をアップロードしました。", "Video uploaded."), file });
  } catch (e) {
    out.destroy();
    fs.rmSync(tmp, { force: true });
    const status = (e as { status?: number }).status;
    if (status === 413) return Response.json(tooBig, { status });
    if (status === 415) return Response.json({ error: t("File không phải video MP4, WebM hoặc MOV.", "MP4・WebM・MOV の動画ファイルではありません。", "The file is not an MP4, WebM or MOV video.") }, { status });
    return Response.json({ error: t("Tải lên bị gián đoạn, hãy thử lại.", "アップロードが中断されました。もう一度お試しください。", "The upload was interrupted. Please try again.") }, { status: 500 });
  }
}
