import { notFound } from "next/navigation";
import { Quiz } from "@/components/quiz";
import { pickSession } from "@/lib/data";
import { loadProfile } from "@/lib/page";
import { getTopic } from "@/lib/words";

export default async function QuizPage({ params }: PageProps<"/p/[id]/t/[topic]/quiz">) {
  const profile = await loadProfile(params);
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const base = `/p/${profile.id}/t/${topic.id}`;
  return <Quiz profileId={profile.id} wordIds={pickSession(profile.id, topic, 8)} backHref={base} againHref={`${base}/quiz`} />;
}
