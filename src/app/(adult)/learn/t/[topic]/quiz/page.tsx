import { notFound } from "next/navigation";
import { Quiz } from "@/components/quiz";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";
import { getTopic } from "@/lib/words";

export default async function QuizPage({ params }: PageProps<"/learn/t/[topic]/quiz">) {
  const { user } = await requireUser(["admin", "learner"]);
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const base = `/learn/t/${topic.id}`;
  return <Quiz wordIds={pickSession(user.id, topic, 8)} backHref={base} againHref={`${base}/quiz`} />;
}
