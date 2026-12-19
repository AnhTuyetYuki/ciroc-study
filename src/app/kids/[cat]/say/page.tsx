import { notFound } from "next/navigation";
import { SayGame } from "@/components/kids/say-game";
import { sceneObjects } from "@/content/kids";
import { getKidCategory } from "@/lib/kid-content";
import { requireUser } from "@/lib/auth";

export default async function SayPage({ params }: PageProps<"/kids/[cat]/say">) {
  const { cat } = await params;
  const category = getKidCategory(cat);
  if (!category || sceneObjects(category).length < 2) notFound();
  await requireUser();
  return <SayGame cat={category} />;
}
