import { notFound } from "next/navigation";
import { MatchGame } from "@/components/kids/match-game";
import { getKidCategory } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getLevel } from "@/lib/kids-data";

export default async function MatchPage({ params }: PageProps<"/kids/[cat]/match">) {
  const { cat } = await params;
  if (!getKidCategory(cat)) notFound();
  const { user } = await requireUser();
  return <MatchGame categoryId={cat} initialLevel={getLevel(user.id, "match", cat)} />;
}
