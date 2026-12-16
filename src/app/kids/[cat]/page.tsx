import { notFound } from "next/navigation";
import { LearnView } from "@/components/kids/learn-view";
import { getKidCategory } from "@/lib/kid-content";

export default async function KidCategoryPage({ params }: PageProps<"/kids/[cat]">) {
  const { cat } = await params;
  const category = getKidCategory(cat);
  if (!category) notFound();
  return <LearnView cat={category} />;
}
