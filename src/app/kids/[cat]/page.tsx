import { notFound } from "next/navigation";
import { LearnView } from "@/components/kids/learn-view";
import { getKidCategory } from "@/lib/kid-content";

export default async function KidCategoryPage({ params, searchParams }: PageProps<"/kids/[cat]">) {
  const { cat } = await params;
  // Vào từ màn danh mục (?hi): có màn mở đầu; quay lại từ trò chơi: vào thẳng phần học
  const intro = (await searchParams).hi !== undefined;
  const category = getKidCategory(cat);
  if (!category) notFound();
  return <LearnView key={intro ? "intro" : "learn"} cat={category} intro={intro} />;
}
