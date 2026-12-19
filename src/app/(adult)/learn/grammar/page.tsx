import { LessonList, LevelJump } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { listGrammar } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function GrammarHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const lessons = listGrammar();
  const levels = listLevels().filter((l) => lessons.some((x) => x.levelId === l.id));
  const scores = new Map([...bestScores(user.id, "grammar")].map(([k, v]) => [k.replace(/^grammar:/, ""), v]));
  return (
    <div>
      <PageHead title={`📘 ${t("Ngữ pháp", "文法", "Grammar")}`} sub={<LevelJump levels={levels} />} />
      <LessonList levels={levels} items={lessons} hrefBase="/learn/grammar" scores={scores} explain={user.explain} icon="📘" />
    </div>
  );
}
