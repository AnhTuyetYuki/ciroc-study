import Link from "next/link";
import { getStats } from "@/lib/data";
import { loadProfile } from "@/lib/page";

export default async function Dashboard({ params }: PageProps<"/p/[id]">) {
  const profile = await loadProfile(params);
  const s = getStats(profile.id);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-slate-500">← Đổi người</Link>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-6xl">{profile.avatar}</span>
        <div>
          <h1 className="text-3xl font-extrabold">Hi, {profile.name}!</h1>
          <p className="text-slate-500">Hôm nay đã trả lời {s.today} câu</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card text-center">
          <div className="text-3xl font-extrabold text-orange-500">🔥 {s.streak}</div>
          <div className="text-sm text-slate-500">ngày học liên tục</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-extrabold text-amber-500">⭐ {s.totalMastered}</div>
          <div className="text-sm text-slate-500">từ đã thuộc</div>
        </div>
      </div>

      {s.totalDue > 0 && (
        <Link href={`/p/${profile.id}/review`} className="btn w-full bg-rose-400 py-4 text-white hover:bg-rose-500">
          🔁 Ôn tập ({s.totalDue} từ đến lúc ôn)
        </Link>
      )}

      <h2 className="text-xl font-bold">Chủ đề</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s.topics.map(({ topic, mastered, seen }) => {
          const total = topic.words.length;
          return (
            <Link key={topic.id} href={`/p/${profile.id}/t/${topic.id}`} className="card transition hover:-translate-y-1">
              <div className="text-5xl">{topic.emoji}</div>
              <div className="mt-2 font-bold">{topic.titleEn}</div>
              <div className="text-sm text-slate-500">{topic.title}</div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-label={`Đã thuộc ${mastered}/${total}`}>
                <div className="h-full bg-sky-200" style={{ width: `${(seen / total) * 100}%` }}>
                  <div className="h-full bg-emerald-400" style={{ width: seen ? `${(mastered / seen) * 100}%` : 0 }} />
                </div>
              </div>
              <div className="mt-1 text-xs text-slate-500">⭐ {mastered}/{total}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
