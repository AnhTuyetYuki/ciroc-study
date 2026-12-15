import { notFound } from "next/navigation";
import { FindGame } from "@/components/kids/find-game";
import { getKidCategory } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getLevel } from "@/lib/kids-data";

export default async function FindPage({ params }: PageProps<"/kids/[cat]/find">) {
  const { cat } = await params;
  if (!getKidCategory(cat)) notFound();
  const { user } = await requireUser();
  return <FindGame categoryId={cat} initialLevel={getLevel(user.id, "find", cat)} />;
}
