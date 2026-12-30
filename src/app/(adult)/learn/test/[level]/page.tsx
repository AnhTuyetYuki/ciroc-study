import { notFound } from "next/navigation";
import { TestRunner } from "@/components/test-runner";
import { primaryOf } from "@/content/accent";
import { requireUser } from "@/lib/auth";
import { listDialogues, listGrammar, listReadings } from "@/lib/lessons";
import { buildTest, parseLength } from "@/lib/test-builder";
import { getLevel } from "@/lib/vocab";

export default async function TestPage({ params, searchParams }: PageProps<"/learn/test/[level]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const level = getLevel((await params).level);
  if (!level) notFound();
  const n = parseLength((await searchParams).n);
  const questions = buildTest(
    {
      words: level.topics.flatMap((tp) => tp.words),
      grammar: listGrammar().filter((g) => g.levelId === level.id),
      readings: listReadings().filter((r) => r.levelId === level.id),
      dialogues: listDialogues().filter((d) => d.levelId === level.id),
    },
    n,
    { variety: primaryOf(user.accent), explain: user.explain },
  );
  return <TestRunner questions={questions} levelId={level.id} levelCode={level.code} n={n} explain={user.explain} />;
}
