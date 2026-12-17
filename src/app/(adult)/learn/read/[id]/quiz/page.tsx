import { notFound } from "next/navigation";
import { ExerciseRunner } from "@/components/exercise-runner";
import { exercisesOf } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { getReading } from "@/lib/lessons";

export default async function ReadingQuiz({ params }: PageProps<"/learn/read/[id]/quiz">) {
  const { user } = await requireUser(["admin", "learner"]);
  const r = getReading((await params).id);
  if (!r) notFound();
  const base = `/learn/read/${r.id}`;
  return <ExerciseRunner items={exercisesOf(r.questions)} explain={user.explain} kind="reading" scope={`reading:${r.id}`} backHref={base} againHref={`${base}/quiz`} />;
}
