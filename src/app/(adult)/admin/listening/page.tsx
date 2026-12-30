import { PageHead } from "@/components/page-head";
import { dialogueOf, exercisesOf } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { listDialogues } from "@/lib/lessons";
import { missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listLevels } from "@/lib/vocab";
import { AddLessonForm } from "../lessons/forms";
import { LessonAdminList } from "../lessons/lesson-admin-list";
import { WordAudioButton } from "../vocab/forms";
import { getT } from "@/lib/i18n-server";

export default async function ListeningAdmin() {
  await requireUser(["admin"]);
  const t = await getT();
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const list = listDialogues({ includeHidden: true });
  const missing = missingWordAudio().length;
  return (
    <div className="space-y-4">
      <PageHead
        back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }}
        title={t("🎧 Nghe hội thoại", "🎧 リスニング", "🎧 Listening")}
        sub={`${list.length} ${t("bài", "レッスン", "lessons")} · ${t("giọng nam đổi ở Quản lý → Từ vựng", "男性の声は 管理 → 単語 で変更", "change the male voice in Admin → Vocabulary")}`}
      />
      {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
      <LessonAdminList
        kind="listening"
        levels={levels}
        items={list.map((d) => {
          const { speakers, lines } = dialogueOf(d);
          const n = exercisesOf(d.questions).length;
          return {
            ...d,
            info: `${speakers.map((s) => `${s.who === "m" ? "👨" : "👩"} ${s.name}`).join(", ")} · ${lines.length} ${t("câu thoại", "セリフ", "lines")} · ${n} ${t("câu hỏi", "問", "questions")}`,
            warn: !lines.length ? t("chưa có lời thoại", "セリフなし", "no lines") : n ? undefined : t("chưa có câu hỏi", "問題なし", "no questions"),
          };
        })}
      />
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("＋ Thêm hội thoại", "＋ 会話を追加", "＋ Add dialogue")}</summary>
        <div className="mt-3">
          <AddLessonForm kind="listening" levels={levels} />
        </div>
      </details>
    </div>
  );
}
