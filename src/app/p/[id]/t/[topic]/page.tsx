import Link from "next/link";
import { notFound } from "next/navigation";
import { SpeakButton } from "@/components/speak-button";
import { Stars } from "@/components/stars";
import { getProgress } from "@/lib/data";
import { loadProfile } from "@/lib/page";
import { getTopic } from "@/lib/words";

export default async function TopicPage({ params }: PageProps<"/p/[id]/t/[topic]">) {
  const profile = await loadProfile(params);
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const progress = getProgress(profile.id);
  const base = `/p/${profile.id}/t/${topic.id}`;
  return (
    <div className="space-y-6">
      <Link href={`/p/${profile.id}`} className="text-slate-500">← Chủ đề</Link>
      <h1 className="text-3xl font-extrabold">
        {topic.emoji} {topic.titleEn} <span className="text-lg font-normal text-slate-500">· {topic.title}</span>
      </h1>
      <div className="grid grid-cols-2 gap-3">
        <Link href={`${base}/cards`} className="btn bg-sky-400 py-5 text-white hover:bg-sky-500">🃏 Thẻ học</Link>
        <Link href={`${base}/quiz`} className="btn bg-violet-400 py-5 text-white hover:bg-violet-500">🎯 Trò chơi</Link>
      </div>
      <ul className="card divide-y divide-slate-100">
        {topic.words.map((w) => (
          <li key={w.id} className="flex items-center gap-3 py-3">
            <span className="w-12 text-center text-4xl">{w.emoji}</span>
            <div className="flex-1">
              <div className="text-lg font-bold">{w.en}</div>
              <div className="text-sm text-slate-500">{w.vi} · {w.ja}</div>
            </div>
            <Stars box={progress.get(w.id)?.box ?? 0} />
            <SpeakButton text={w.en} />
          </li>
        ))}
      </ul>
    </div>
  );
}
