import Link from "next/link";
import type { Title3 } from "@/content/lesson-parse";
import type { Explain } from "@/content/vocab";
import { getT } from "@/lib/i18n-server";

export function titleSub(t: Title3, e: Explain): string {
  return e === "vi" ? t.vi : e === "ja" ? t.ja || t.vi : [t.vi, t.ja].filter(Boolean).join(" · ");
}

type Item = { id: string; levelId: string; title: Title3; emoji?: string };

/** Danh sách bài theo cấp độ (ngữ pháp / đọc hiểu), dạng lưới ô gọn */
export async function LessonList({
  levels,
  items,
  hrefBase,
  scores,
  explain,
  icon,
}: {
  levels: { id: string; code: string; name: { vi: string; ja: string } }[];
  items: Item[];
  hrefBase: string;
  scores: Map<string, { best: number; total: number; times: number }>;
  explain: Explain;
  icon: string;
}) {
  const groups = levels.map((l) => ({ level: l, list: items.filter((x) => x.levelId === l.id) })).filter((g) => g.list.length);
  const tr = await getT();
  if (!groups.length) return <p className="text-slate-500">{tr("Chưa có bài nào.", "まだレッスンがありません。", "No lessons yet.")}</p>;
  return (
    <div className="space-y-5">
      {groups.map(({ level, list }) => {
        const done = list.filter((x) => scores.has(x.id)).length;
        return (
          <section key={level.id} id={`lv-${level.id}`} className="scroll-mt-28 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-xl font-extrabold">{level.code}</h2>
              <span className="text-sm text-slate-500">{explain === "ja" ? level.name.ja : level.name.vi}</span>
              <span className="ml-auto text-sm text-slate-500">
                ✅ {done}/{list.length}
              </span>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2">
              {list.map((x) => {
                const s = scores.get(x.id);
                const sub = titleSub(x.title, explain);
                return (
                  <Link
                    key={x.id}
                    href={`${hrefBase}/${x.id}`}
                    className="flex items-center gap-2 rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-amber-300"
                  >
                    <span className="text-2xl">{x.emoji || icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block leading-tight font-bold">{x.title.en}</span>
                      <span className="block truncate text-xs text-slate-500" title={sub}>
                        {sub}
                      </span>
                    </span>
                    {s && (
                      <span className={`shrink-0 rounded-lg px-1.5 py-0.5 text-xs font-bold ${s.best / s.total >= 0.8 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {s.best}/{s.total}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Nút nhảy nhanh tới cấp độ */
export function LevelJump({ levels }: { levels: { id: string; code: string }[] }) {
  return (
    <nav className="flex flex-wrap gap-1">
      {levels.map((l) => (
        <a key={l.id} href={`#lv-${l.id}`} className="rounded-lg bg-white px-2 py-0.5 font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-amber-100">
          {l.code}
        </a>
      ))}
    </nav>
  );
}
