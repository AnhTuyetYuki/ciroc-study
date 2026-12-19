import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";
import { getT } from "@/lib/i18n-server";

export default async function LearnHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const s = getStats(user.id);
  const ja = user.explain === "ja";
  return (
    <div>
      <PageHead
        title={`📖 ${t("Từ vựng", "単語", "Vocabulary")}`}
        sub={
          <nav className="flex flex-wrap gap-1">
            {s.levels.map(({ level }) => (
              <a key={level.id} href={`#lv-${level.id}`} className="rounded-lg bg-white px-2 py-0.5 font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-amber-100">
                {level.code}
              </a>
            ))}
          </nav>
        }
        actions={
          s.totalDue > 0 && (
            <Link href="/learn/review" className="btn bg-rose-400 px-4 py-2 text-white hover:bg-rose-500">
              🔁 {t("Ôn tập", "復習", "Review")} ({s.totalDue})
            </Link>
          )
        }
      />
      <div className="space-y-5">
        {s.levels.map(({ level, total, mastered, topics }) => (
          <section key={level.id} id={`lv-${level.id}`} className="scroll-mt-28 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-xl font-extrabold">{level.code}</h2>
              <span className="text-sm text-slate-500">{ja ? level.name.ja : level.name.vi}</span>
              {total > 0 && <span className="ml-auto text-sm text-slate-500">⭐ {mastered}/{total}</span>}
            </div>
            {topics.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Chưa có chủ đề.", "トピックがまだありません。", "No topics yet.")}</p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
                {topics.map(({ topic, mastered, seen }) => {
                  const n = topic.words.length;
                  const sub =
                    user.explain === "vi" ? topic.title.vi : user.explain === "ja" ? topic.title.ja || topic.title.vi : [topic.title.vi, topic.title.ja].filter(Boolean).join(" · ");
                  return (
                    <Link
                      key={topic.id}
                      href={`/learn/t/${topic.id}`}
                      className="flex flex-col rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-amber-300"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{topic.emoji || "📘"}</span>
                        <span className="min-w-0 leading-tight font-bold">{topic.title.en}</span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500" title={sub}>
                        {sub}
                      </div>
                      <div className="mt-auto flex items-center gap-2 pt-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" aria-label={`${t("Đã thuộc", "覚えた", "Learnt")} ${mastered}/${n}`}>
                          <div className="h-full bg-sky-200" style={{ width: n ? `${(seen / n) * 100}%` : 0 }}>
                            <div className="h-full bg-emerald-400" style={{ width: seen ? `${(mastered / seen) * 100}%` : 0 }} />
                          </div>
                        </div>
                        <span className="shrink-0 text-xs text-slate-500">
                          {mastered}/{n}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
