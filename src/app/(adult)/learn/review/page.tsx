import { Quiz } from "@/components/quiz";
import { requireUser } from "@/lib/auth";
import { pickSession } from "@/lib/data";

/** Ôn tập: các từ đã đến lúc ôn, trộn mọi chủ đề */
export default async function ReviewPage() {
  const { user } = await requireUser(["admin", "learner"]);
  return <Quiz wordIds={pickSession(user.id, undefined, 12)} backHref="/learn" againHref="/learn/review" />;
}
