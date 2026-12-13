import { Quiz } from "@/components/quiz";
import { pickSession } from "@/lib/data";
import { loadProfile } from "@/lib/page";

/** Ôn tập: các từ đã đến lúc ôn, trộn mọi chủ đề */
export default async function ReviewPage({ params }: PageProps<"/p/[id]/review">) {
  const profile = await loadProfile(params);
  return <Quiz profileId={profile.id} wordIds={pickSession(profile.id, undefined, 12)} backHref={`/p/${profile.id}`} againHref={`/p/${profile.id}/review`} />;
}
