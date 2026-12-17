import Link from "next/link";
import { notFound } from "next/navigation";
import { Ipa, Meaning } from "@/components/meaning";
import { SpeakButton } from "@/components/speak-button";
import { Stars } from "@/components/stars";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/data";
import { getTopic } from "@/lib/vocab";

export default async function TopicPage({ params }: PageProps<"/learn/t/[topic]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const found = getTopic((await params).topic);
  if (!found) notFound();
  const { level, topic } = found;
  const progress = getProgress(user.id);
  const base = `/learn/t/${topic.id}`;
  const e = user.explain;
  return (
    <div className="space-y-6">
      <Link href="/learn" className="text-slate-500">
        ← {level.code}
      </Link>
      <h1 className="text-3xl font-extrabold">
        {topic.emoji} {topic.title.en} <Meaning vi={topic.title.vi} ja={topic.title.ja} explain={e} className="text-lg font-normal text-slate-500" />
      </h1>
      <div className="grid grid-cols-2 gap-3">
        <Link href={`${base}/cards`} className="btn bg-sky-400 py-5 text-white hover:bg-sky-500">
          🃏 Thẻ học
        </Link>
        <Link href={`${base}/quiz`} className="btn bg-violet-400 py-5 text-white hover:bg-violet-500">
          🎯 Trắc nghiệm
        </Link>
      </div>
      <ul className="card divide-y divide-slate-100">
        {topic.words.map((w) => (
          <li key={w.id} className="flex items-start gap-3 py-3">
            {w.emoji && <span className="w-10 shrink-0 text-center text-3xl">{w.emoji}</span>}
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-lg font-bold">{w.en}</span>
                <Ipa ipa={w.ipa} className="text-sm" />
                {w.pos && <span className="rounded bg-slate-100 px-1.5 text-xs text-slate-500">{w.pos}</span>}
              </div>
              <Meaning vi={w.vi} ja={w.ja} explain={e} className="block text-sm" />
              {w.example && (
                <div className="flex items-start gap-1.5 text-sm text-slate-600">
                  <div className="min-w-0">
                    <span className="italic">“{w.example}”</span>
                    <Meaning vi={w.exampleVi} ja={w.exampleJa} explain={e} className="block text-xs text-slate-500" />
                  </div>
                  <SpeakButton text={w.example} rate={0.8} className="px-2 py-1 text-sm" />
                </div>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <SpeakButton text={w.en} />
              <Stars box={progress.get(w.id)?.box ?? 0} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
