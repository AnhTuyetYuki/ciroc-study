import Link from "next/link";
import { notFound } from "next/navigation";
import { DialoguePlayer } from "@/components/dialogue-player";
import { titleSub } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { dialogueOf, exercisesOf } from "@/content/lesson-parse";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { getDialogue } from "@/lib/lessons";
import { getLevel } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function ListenPage({ params }: PageProps<"/learn/listen/[id]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const d = getDialogue((await params).id);
  if (!d) notFound();
  const tr = await getT();
  const level = getLevel(d.levelId);
  const { lines } = dialogueOf(d);
  const questions = exercisesOf(d.questions).length;
  const score = bestScores(user.id, "listening").get(`listen:${d.id}`);
  const quiz = questions > 0 && (
    <Link href={`/learn/listen/${d.id}/quiz`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
      ❓ {tr("Câu hỏi", "問題", "Questions")} ({questions}){score && <span className="ml-1 text-sm opacity-90">· {tr("cao nhất", "最高", "best")} {score.best}/{score.total}</span>}
    </Link>
  );
  return (
    <div>
      <PageHead back={{ href: "/learn/listen", label: level?.code ?? tr("Nghe", "リスニング", "Listening") }} title={`${d.emoji || "🎧"} ${d.title.en}`} sub={titleSub(d.title, user.explain)} actions={quiz} />
      <div className="mx-auto max-w-4xl space-y-4">
        <p className="text-sm text-slate-500">
          {tr(
            "Mẹo: nghe cả bài trước, chưa xem chữ. Sau đó bật chữ và bản dịch để kiểm tra, rồi chạm từng câu để nghe lại.",
            "コツ：まず文字を見ずに全部聞いてみましょう。そのあと英文と訳を表示して確認し、1文ずつタップして聞き直します。",
            "Tip: listen to the whole dialogue first without the text. Then turn on the text and translation to check, and tap each line to hear it again.",
          )}
        </p>
        <div className="card">
          <DialoguePlayer lines={lines} explain={user.explain} />
        </div>
        {quiz && <div className="[&>a]:w-full">{quiz}</div>}
      </div>
    </div>
  );
}
