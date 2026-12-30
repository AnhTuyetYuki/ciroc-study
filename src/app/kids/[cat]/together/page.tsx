import { notFound } from "next/navigation";
import { TogetherGame } from "@/components/kids/together-game";
import { togetherObjects } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { getKidCategory } from "@/lib/kid-content";
import { familyBasket } from "@/lib/kids-data";

export default async function TogetherPage({ params }: PageProps<"/kids/[cat]/together">) {
  const { cat } = await params;
  const category = getKidCategory(cat);
  if (!category || togetherObjects(category).length < 3) notFound();
  const { user, parent } = await requireUser();
  const t = await getT();
  const kid = user.role === "kid" ? { name: user.name, avatar: user.avatar } : { name: t("Bé", "子ども", "Child"), avatar: "🧒" };
  // người lớn: bố/mẹ đã mở chế độ bé, hoặc người lớn đang dùng khu bé
  const g = parent ?? (user.role !== "kid" ? user : undefined);
  const grown = g ? { name: g.name, avatar: g.avatar } : { name: t("Bố mẹ", "パパ・ママ", "Mum & Dad"), avatar: "🧑" };
  return <TogetherGame cat={category} kid={kid} grown={grown} basketTotal={familyBasket()} />;
}
