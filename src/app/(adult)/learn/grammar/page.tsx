import { LessonList, LevelJump } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { listGrammar } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";

export default async function GrammarHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const lessons = listGrammar();
  const levels = listLevels().filter((l) => lessons.some((x) => x.levelId === l.id));
  const scores = new Map([...bestScores(user.id, "grammar")].map(([k, v]) => [k.replace(/^grammar:/, ""), v]));
  return (
    <div>
      <PageHead title="📘 Ngữ pháp" sub={<LevelJump levels={levels} />} />
      <LessonList levels={levels} items={lessons} hrefBase="/learn/grammar" scores={scores} explain={user.explain} icon="📘" />
    </div>
  );
}
