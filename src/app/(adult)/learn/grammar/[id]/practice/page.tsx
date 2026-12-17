import { notFound } from "next/navigation";
import { ExerciseRunner } from "@/components/exercise-runner";
import { exercisesOf } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { getGrammar } from "@/lib/lessons";

export default async function GrammarPractice({ params }: PageProps<"/learn/grammar/[id]/practice">) {
  const { user } = await requireUser(["admin", "learner"]);
  const l = getGrammar((await params).id);
  if (!l) notFound();
  const base = `/learn/grammar/${l.id}`;
  return <ExerciseRunner items={exercisesOf(l.exercises)} explain={user.explain} kind="grammar" scope={`grammar:${l.id}`} backHref={base} againHref={`${base}/practice`} />;
}
