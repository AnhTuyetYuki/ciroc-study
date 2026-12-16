import fs from "node:fs/promises";
import path from "node:path";
import { IMAGE_FILE, imagesDir, mimeOf } from "@/lib/media";

/** Ảnh nội dung khu bé (tải lên hoặc chọn từ Pixabay ở trang quản lý). Tên file ngẫu nhiên, không đổi → cache lâu. */
export async function GET(_req: Request, ctx: RouteContext<"/media/img/[file]">) {
  const { file } = await ctx.params;
  if (!IMAGE_FILE.test(file)) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(imagesDir(), file));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": mimeOf(file), "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
