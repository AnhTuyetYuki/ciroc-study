import { notFound } from "next/navigation";
import { Quiz } from "@/components/quiz";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";
import { getTopic } from "@/lib/vocab";

export default async function QuizPage({ params }: PageProps<"/learn/t/[topic]/quiz">) {
  const { user } = await requireUser(["admin", "learner"]);
  const found = getTopic((await params).topic);
  if (!found) notFound();
  const { level, topic } = found;
  const base = `/learn/t/${topic.id}`;
  const ids = pickSession(user.id, topic.words, 8);
  const words = ids.map((id) => topic.words.find((w) => w.id === id)!);
  // đáp án nhiễu: cùng chủ đề trước; chủ đề ít từ thì lấy thêm từ cùng cấp độ
  const pool = topic.words.length >= 6 ? topic.words : level.topics.flatMap((t) => t.words);
  return <Quiz words={words} pool={pool} explain={user.explain} backHref={base} againHref={`${base}/quiz`} scope={topic.id} />;
}
