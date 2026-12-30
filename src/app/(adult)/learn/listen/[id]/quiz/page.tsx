import { notFound } from "next/navigation";
import { DialoguePlayer } from "@/components/dialogue-player";
import { ExerciseRunner } from "@/components/exercise-runner";
import { getT } from "@/lib/i18n-server";
import { dialogueOf, exercisesOf } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { getDialogue } from "@/lib/lessons";

export default async function ListenQuiz({ params }: PageProps<"/learn/listen/[id]/quiz">) {
  const { user } = await requireUser(["admin", "learner"]);
  const d = getDialogue((await params).id);
  if (!d) notFound();
  const base = `/learn/listen/${d.id}`;
  const t = await getT();
  return (
    <>
      <ExerciseRunner items={exercisesOf(d.questions)} explain={user.explain} kind="listening" scope={`listen:${d.id}`} backHref={base} againHref={`${base}/quiz`} />
      {/* nghe lại hội thoại trong lúc trả lời (mặc định ẩn chữ) */}
      <details className="card mx-auto mt-5 max-w-2xl">
        <summary className="cursor-pointer font-bold">🎧 {t("Nghe lại hội thoại", "会話をもう一度聞く", "Listen to the dialogue again")}</summary>
        <div className="mt-3">
          <DialoguePlayer lines={dialogueOf(d).lines} explain={user.explain} hideText />
        </div>
      </details>
    </>
  );
}
