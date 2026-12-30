import { TestRunner } from "@/components/test-runner";
import { primaryOf } from "@/content/accent";
import { requireUser } from "@/lib/auth";
import { listDialogues, listGrammar } from "@/lib/lessons";
import { currentLevel, missionWords } from "@/lib/mission";
import { buildMission, MISSION_PLAN } from "@/lib/test-builder";

/** Nhiệm vụ 5 phút hôm nay: 5 từ (đến hạn ôn trước), 1 phiên âm, 1 câu ngữ pháp, 1 câu nghe, theo cấp độ hiện tại */
export default async function TodayPage() {
  const { user } = await requireUser(["admin", "learner"]);
  const level = currentLevel(user);
  const questions = level
    ? buildMission(
        {
          words: level.topics.flatMap((t) => t.words),
          grammar: listGrammar().filter((g) => g.levelId === level.id),
          readings: [],
          dialogues: listDialogues().filter((d) => d.levelId === level.id),
        },
        missionWords(user.id, level, MISSION_PLAN.vocab),
        { variety: primaryOf(user.accent), explain: user.explain },
      )
    : [];
  return <TestRunner mission questions={questions} levelId={level?.id ?? ""} levelCode={level?.code ?? ""} n={questions.length} explain={user.explain} />;
}
