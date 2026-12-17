import { notFound } from "next/navigation";
import { Flashcards } from "@/components/flashcards";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";
import { getTopic } from "@/lib/vocab";

export default async function CardsPage({ params }: PageProps<"/learn/t/[topic]/cards">) {
  const { user } = await requireUser(["admin", "learner"]);
  const found = getTopic((await params).topic);
  if (!found) notFound();
  const { topic } = found;
  const base = `/learn/t/${topic.id}`;
  const ids = pickSession(user.id, topic.words, 8);
  const words = ids.map((id) => topic.words.find((w) => w.id === id)!);
  return <Flashcards words={words} explain={user.explain} backHref={base} againHref={`${base}/cards`} scope={topic.id} />;
}
