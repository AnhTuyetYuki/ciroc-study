import Link from "next/link";
import { notFound } from "next/navigation";
import { Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { WordGrid } from "@/components/word-grid";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { getTopic } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function TopicPage({ params }: PageProps<"/learn/t/[topic]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const found = getTopic((await params).topic);
  if (!found) notFound();
  const { level, topic } = found;
  const t = await getT();
  const progress = getProgress(user.id);
  const boxes: Record<string, number> = {};
  for (const w of topic.words) boxes[w.id] = progress.get(w.id)?.box ?? 0;
  const base = `/learn/t/${topic.id}`;
  const e = user.explain;
  return (
    <div>
      <PageHead
        back={{ href: "/learn", label: level.code }}
        title={
          <>
            {topic.emoji} {topic.title.en}
          </>
        }
        sub={
          <>
            <Meaning vi={topic.title.vi} ja={topic.title.ja} explain={e} /> · {topic.words.length} {t("từ", "語", "words")}
          </>
        }
        actions={
          <div className="flex gap-2">
            <Link href={`${base}/cards`} className="btn bg-sky-400 px-4 py-2 text-white hover:bg-sky-500">
              🃏 {t("Thẻ học", "単語カード", "Flashcards")}
            </Link>
            <Link href={`${base}/quiz`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              🎯 {t("Trắc nghiệm", "クイズ", "Quiz")}
            </Link>
          </div>
        }
      />
      <WordGrid words={topic.words} explain={e} boxes={boxes} />
    </div>
  );
}
