import { StickerBook } from "@/components/kids/sticker-book";
import { requireUser } from "@/lib/auth";
import { listStickers } from "@/lib/kids-data";

export default async function StickersPage() {
  const { user } = await requireUser();
  return <StickerBook earned={listStickers(user.id)} />;
}
