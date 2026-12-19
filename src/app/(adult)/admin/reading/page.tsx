import { PageHead } from "@/components/page-head";
import { exercisesOf, paragraphs } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { listReadings } from "@/lib/lessons";
import { missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listLevels } from "@/lib/vocab";
import { AddLessonForm } from "../lessons/forms";
import { LessonAdminList } from "../lessons/lesson-admin-list";
import { WordAudioButton } from "../vocab/forms";
import { getT } from "@/lib/i18n-server";

export default async function ReadingAdmin() {
  await requireUser(["admin"]);
  const t = await getT();
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const list = listReadings({ includeHidden: true });
  const missing = missingWordAudio().length;
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }} title={t("📰 Đọc hiểu", "📰 読解", "📰 Reading")} sub={`${list.length} ${t("bài", "レッスン", "lessons")}`} />
      {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
      <LessonAdminList
        kind="reading"
        levels={levels}
        items={list.map((r) => {
          const words = paragraphs(r.body).join(" ").split(/\s+/).filter(Boolean).length;
          const n = exercisesOf(r.questions).length;
          return { ...r, info: `${words} ${t("từ", "語", "words")} · ${n} ${t("câu hỏi", "問", "questions")}`, warn: !r.body ? t("chưa có bài đọc", "本文なし", "no text") : n ? undefined : t("chưa có câu hỏi", "問題なし", "no questions") };
        })}
      />
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("＋ Thêm bài đọc", "＋ 読み物を追加", "＋ Add reading")}</summary>
        <div className="mt-3">
          <AddLessonForm kind="reading" levels={levels} />
        </div>
      </details>
    </div>
  );
}
