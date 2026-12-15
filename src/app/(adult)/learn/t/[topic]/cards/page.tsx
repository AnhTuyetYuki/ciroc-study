import { notFound } from "next/navigation";
import { Flashcards } from "@/components/flashcards";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";
import { getTopic } from "@/lib/words";

export default async function CardsPage({ params }: PageProps<"/learn/t/[topic]/cards">) {
  const { user } = await requireUser(["admin", "learner"]);
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const base = `/learn/t/${topic.id}`;
  return <Flashcards wordIds={pickSession(user.id, topic, 8)} backHref={base} againHref={`${base}/cards`} />;
}
