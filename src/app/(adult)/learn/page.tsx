import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";

export default async function LearnHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getStats(user.id);
  const ja = user.explain === "ja";
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">📖 Từ vựng</h1>
      {s.totalDue > 0 && (
        <Link href="/learn/review" className="btn w-full bg-rose-400 py-4 text-white hover:bg-rose-500">
          🔁 Ôn tập ({s.totalDue} từ đến lúc ôn)
        </Link>
      )}
      {s.levels.map(({ level, total, mastered, topics }) => (
        <section key={level.id} className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl font-extrabold">{level.code}</h2>
            <span className="text-slate-500">{ja ? level.name.ja : level.name.vi}</span>
            {total > 0 && <span className="ml-auto text-sm text-slate-500">⭐ {mastered}/{total}</span>}
          </div>
          {topics.length === 0 ? (
            <p className="card text-sm text-slate-500">Chưa có chủ đề.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {topics.map(({ topic, mastered, seen }) => {
                const n = topic.words.length;
                return (
                  <Link key={topic.id} href={`/learn/t/${topic.id}`} className="card transition hover:-translate-y-1">
                    <div className="text-4xl">{topic.emoji || "📘"}</div>
                    <div className="mt-2 font-bold">{topic.title.en}</div>
                    <div className="text-sm text-slate-500">
                      {user.explain === "vi" ? topic.title.vi : user.explain === "ja" ? topic.title.ja || topic.title.vi : [topic.title.vi, topic.title.ja].filter(Boolean).join(" · ")}
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-label={`Đã thuộc ${mastered}/${n}`}>
                      <div className="h-full bg-sky-200" style={{ width: n ? `${(seen / n) * 100}%` : 0 }}>
                        <div className="h-full bg-emerald-400" style={{ width: seen ? `${(mastered / seen) * 100}%` : 0 }} />
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      ⭐ {mastered}/{n}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
