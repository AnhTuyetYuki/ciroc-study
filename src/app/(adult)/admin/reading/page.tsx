import { PageHead } from "@/components/page-head";
import { exercisesOf, paragraphs } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { listReadings } from "@/lib/lessons";
import { missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listLevels } from "@/lib/vocab";
import { AddLessonForm } from "../lessons/forms";
import { LessonAdminList } from "../lessons/lesson-admin-list";
import { WordAudioButton } from "../vocab/forms";

export default async function ReadingAdmin() {
  await requireUser(["admin"]);
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const list = listReadings({ includeHidden: true });
  const missing = missingWordAudio().length;
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: "Quản lý" }} title="📰 Đọc hiểu" sub={`${list.length} bài`} />
      {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
      <LessonAdminList
        kind="reading"
        levels={levels}
        items={list.map((r) => {
          const words = paragraphs(r.body).join(" ").split(/\s+/).filter(Boolean).length;
          const n = exercisesOf(r.questions).length;
          return { ...r, info: `${words} từ · ${n} câu hỏi`, warn: !r.body ? "chưa có bài đọc" : n ? undefined : "chưa có câu hỏi" };
        })}
      />
      <details className="card">
        <summary className="cursor-pointer font-bold">＋ Thêm bài đọc</summary>
        <div className="mt-3">
          <AddLessonForm kind="reading" levels={levels} />
        </div>
      </details>
    </div>
  );
}
