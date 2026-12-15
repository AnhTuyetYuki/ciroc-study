import { Credits } from "@/components/credits";
import { CategoryGrid } from "@/components/kids/category-grid";
import { requireUser } from "@/lib/auth";
import { listStickers } from "@/lib/kids-data";

export default async function KidsHome() {
  const { user } = await requireUser();
  return (
    <>
      <CategoryGrid name={user.name} avatar={user.avatar} stickers={listStickers(user.id).length} />
      <Credits />
    </>
  );
}
