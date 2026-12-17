import { LessonList, LevelJump } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { listReadings } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";

export default async function ReadHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const list = listReadings();
  const levels = listLevels().filter((l) => list.some((x) => x.levelId === l.id));
  const scores = new Map([...bestScores(user.id, "reading")].map(([k, v]) => [k.replace(/^reading:/, ""), v]));
  return (
    <div>
      <PageHead title="📰 Đọc hiểu" sub={<LevelJump levels={levels} />} />
      <LessonList levels={levels} items={list} hrefBase="/learn/read" scores={scores} explain={user.explain} icon="📰" />
    </div>
  );
}
