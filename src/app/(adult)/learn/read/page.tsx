import { LessonList, LevelJump } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { listReadings } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function ReadHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const list = listReadings();
  const levels = listLevels().filter((l) => list.some((x) => x.levelId === l.id));
  const scores = new Map([...bestScores(user.id, "reading")].map(([k, v]) => [k.replace(/^reading:/, ""), v]));
  return (
    <div>
      <PageHead title={`📰 ${t("Đọc hiểu", "読解", "Reading")}`} sub={<LevelJump levels={levels} />} />
      <LessonList levels={levels} items={list} hrefBase="/learn/read" scores={scores} explain={user.explain} icon="📰" />
    </div>
  );
}
