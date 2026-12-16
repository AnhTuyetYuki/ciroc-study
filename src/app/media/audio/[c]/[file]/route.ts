import fs from "node:fs/promises";
import path from "node:path";
import { CHARACTER_IDS } from "@/lib/kid-settings";
import { AUDIO_FILE, audioDataDir, audioPublicDir } from "@/lib/media";

/** Giọng AI: file tạo ở trang quản lý (thư mục dữ liệu) hoặc file đi kèm code (public/audio). Tên file theo nội dung → cache lâu. */
export async function GET(_req: Request, ctx: RouteContext<"/media/audio/[c]/[file]">) {
  const { c, file } = await ctx.params;
  if (!(CHARACTER_IDS as readonly string[]).includes(c) || !AUDIO_FILE.test(file)) return new Response("Not found", { status: 404 });
  for (const dir of [audioDataDir(), audioPublicDir()]) {
    try {
      const data = await fs.readFile(path.join(dir, c, file));
      return new Response(new Uint8Array(data), {
        headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=31536000, immutable" },
      });
    } catch {
      // thử thư mục tiếp theo
    }
  }
  return new Response("Not found", { status: 404 });
}
