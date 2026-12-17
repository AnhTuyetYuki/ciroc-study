import { PairsPractice } from "@/components/pairs-practice";
import { requireUser } from "@/lib/auth";
import { getIpa, listPairs, pairsForSound } from "@/lib/vocab";

export default async function PairsPage({ searchParams }: PageProps<"/learn/ipa/pairs">) {
  await requireUser(["admin", "learner"]);
  const sound = (await searchParams).sound;
  const s = typeof sound === "string" ? getIpa(sound) : undefined;
  const pairs = s ? pairsForSound(s.symbol) : listPairs();
  return <PairsPractice pairs={pairs} title={s ? `/${s.symbol}/` : "Tất cả"} scope={s ? `ipa:${s.id}` : "pairs"} backHref={s ? `/learn/ipa/${s.id}` : "/learn/ipa"} againHref={s ? `/learn/ipa/pairs?sound=${s.id}` : "/learn/ipa/pairs"} />;
}
