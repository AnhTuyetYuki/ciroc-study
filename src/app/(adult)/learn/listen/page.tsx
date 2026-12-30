import { LessonList, LevelJump } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { listDialogues } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function ListenHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const list = listDialogues();
  const levels = listLevels().filter((l) => list.some((x) => x.levelId === l.id));
  const scores = new Map([...bestScores(user.id, "listening")].map(([k, v]) => [k.replace(/^listen:/, ""), v]));
  return (
    <div>
      <PageHead title={`🎧 ${t("Nghe hội thoại", "リスニング", "Listening")}`} sub={<LevelJump levels={levels} />} />
      <LessonList levels={levels} items={list} hrefBase="/learn/listen" scores={scores} explain={user.explain} icon="🎧" />
    </div>
  );
}
