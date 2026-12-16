import { StickerBook } from "@/components/kids/sticker-book";
import { requireUser } from "@/lib/auth";
import { listKidCategories } from "@/lib/kid-content";
import { listStickers } from "@/lib/kids-data";

export default async function StickersPage() {
  const { user } = await requireUser();
  return <StickerBook categories={listKidCategories()} earned={listStickers(user.id)} />;
}
