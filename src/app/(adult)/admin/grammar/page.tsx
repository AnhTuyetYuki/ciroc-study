import { PageHead } from "@/components/page-head";
import { exercisesOf, parseExamples } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { listGrammar } from "@/lib/lessons";
import { missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listLevels } from "@/lib/vocab";
import { AddLessonForm } from "../lessons/forms";
import { LessonAdminList } from "../lessons/lesson-admin-list";
import { WordAudioButton } from "../vocab/forms";

export default async function GrammarAdmin() {
  await requireUser(["admin"]);
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const lessons = listGrammar({ includeHidden: true });
  const missing = missingWordAudio().length;
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: "Quản lý" }} title="📘 Ngữ pháp" sub={`${lessons.length} bài`} />
      {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
      <LessonAdminList
        kind="grammar"
        levels={levels}
        items={lessons.map((l) => {
          const n = exercisesOf(l.exercises).length;
          return { ...l, info: `${parseExamples(l.examples).length} ví dụ · ${n} câu bài tập`, warn: n ? undefined : "chưa có bài tập" };
        })}
      />
      <details className="card">
        <summary className="cursor-pointer font-bold">＋ Thêm bài ngữ pháp</summary>
        <div className="mt-3">
          <AddLessonForm kind="grammar" levels={levels} />
        </div>
      </details>
    </div>
  );
}
