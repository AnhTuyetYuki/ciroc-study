import { PageHead } from "@/components/page-head";
import { exercisesOf, parseExamples } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { listGrammar } from "@/lib/lessons";
import { missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listLevels } from "@/lib/vocab";
import { AddLessonForm } from "../lessons/forms";
import { LessonAdminList } from "../lessons/lesson-admin-list";
import { WordAudioButton } from "../vocab/forms";
import { getT } from "@/lib/i18n-server";

export default async function GrammarAdmin() {
  await requireUser(["admin"]);
  const t = await getT();
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const lessons = listGrammar({ includeHidden: true });
  const missing = missingWordAudio().length;
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }} title={t("📘 Ngữ pháp", "📘 文法", "📘 Grammar")} sub={`${lessons.length} ${t("bài", "レッスン", "lessons")}`} />
      {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
      <LessonAdminList
        kind="grammar"
        levels={levels}
        items={lessons.map((l) => {
          const n = exercisesOf(l.exercises).length;
          return { ...l, info: `${parseExamples(l.examples).length} ${t("ví dụ", "例文", "examples")} · ${n} ${t("câu bài tập", "問", "exercises")}`, warn: n ? undefined : t("chưa có bài tập", "練習問題なし", "no exercises") };
        })}
      />
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("＋ Thêm bài ngữ pháp", "＋ 文法レッスンを追加", "＋ Add grammar lesson")}</summary>
        <div className="mt-3">
          <AddLessonForm kind="grammar" levels={levels} />
        </div>
      </details>
    </div>
  );
}
