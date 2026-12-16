import { notFound } from "next/navigation";
import { MatchGame } from "@/components/kids/match-game";
import { getKidCategory } from "@/lib/kid-content";
import { requireUser } from "@/lib/auth";
import { getLevel } from "@/lib/kids-data";

export default async function MatchPage({ params }: PageProps<"/kids/[cat]/match">) {
  const { cat } = await params;
  const category = getKidCategory(cat);
  if (!category) notFound();
  const { user } = await requireUser();
  return <MatchGame cat={category} initialLevel={getLevel(user.id, "match", cat)} />;
}
