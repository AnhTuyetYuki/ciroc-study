import { Quiz } from "@/components/quiz";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";
import { allWords } from "@/lib/vocab";

/** Ôn tập: các từ đã đến lúc ôn, trộn mọi chủ đề */
export default async function ReviewPage() {
  const { user } = await requireUser(["admin", "learner"]);
  const all = allWords();
  const byId = new Map(all.map((x) => [x.word.id, x]));
  const words = pickSession(user.id, undefined, 12).map((id) => byId.get(id)!.word);
  const levels = new Set(words.map((w) => byId.get(w.id)!.levelId));
  const pool = all.filter((x) => levels.has(x.levelId)).map((x) => x.word);
  return <Quiz words={words} pool={pool} explain={user.explain} backHref="/learn" againHref="/learn/review" kind="review" scope="review" />;
}
