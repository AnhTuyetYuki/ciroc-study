import { notFound } from "next/navigation";
import { FindGame } from "@/components/kids/find-game";
import { getKidCategory } from "@/lib/kid-content";
import { requireUser } from "@/lib/auth";
import { getLevel } from "@/lib/kids-data";

export default async function FindPage({ params }: PageProps<"/kids/[cat]/find">) {
  const { cat } = await params;
  const category = getKidCategory(cat);
  if (!category) notFound();
  const { user } = await requireUser();
  return <FindGame cat={category} initialLevel={getLevel(user.id, "find", cat)} />;
}
