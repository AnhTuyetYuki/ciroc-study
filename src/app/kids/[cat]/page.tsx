import { notFound } from "next/navigation";
import { LearnView } from "@/components/kids/learn-view";
import { getKidCategory } from "@/content/kids";

export default async function KidCategoryPage({ params }: PageProps<"/kids/[cat]">) {
  const { cat } = await params;
  if (!getKidCategory(cat)) notFound();
  return <LearnView categoryId={cat} />;
}
