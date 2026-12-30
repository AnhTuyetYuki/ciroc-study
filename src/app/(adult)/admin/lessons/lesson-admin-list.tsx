import Link from "next/link";
import type { Title3 } from "@/content/lesson-parse";
import type { LessonKind } from "@/lib/lessons";
import { LessonMove } from "./forms";
import { getT } from "@/lib/i18n-server";

type Item = { id: string; levelId: string; title: Title3; emoji?: string; hidden?: boolean; info: string; warn?: string };

/** Danh sách bài (quản lý), nhóm theo cấp độ, có nút đổi thứ tự */
export async function LessonAdminList({ kind, levels, items }: { kind: LessonKind; levels: { id: string; code: string }[]; items: Item[] }) {
  const t = await getT();
  const base = { grammar: "/admin/grammar", reading: "/admin/reading", listening: "/admin/listening" }[kind];
  return (
    <div className="space-y-4">
      {levels.map((l) => {
        const list = items.filter((x) => x.levelId === l.id);
        if (!list.length) return null;
        return (
          <section key={l.id} className="space-y-2">
            <h2 className="text-lg font-bold">
              {l.code} <span className="text-sm font-normal text-slate-400">({list.length})</span>
            </h2>
            <ul className="grid gap-x-4 rounded-2xl bg-white px-3 py-1 shadow-sm ring-1 ring-black/5 grid-cols-1 xl:grid-cols-2">
              {list.map((x, i) => (
                <li key={x.id} className={`flex min-w-0 items-center gap-2 border-b border-slate-100 py-1.5 ${x.hidden ? "opacity-60" : ""}`}>
                  <LessonMove kind={kind} id={x.id} first={i === 0} last={i === list.length - 1} />
                  {x.emoji && <span className="text-2xl">{x.emoji}</span>}
                  <Link href={`${base}/${x.id}`} className="min-w-0 flex-1 hover:underline">
                    <div>
                      <b>{x.title.en}</b> {x.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs">{t("đang ẩn", "非表示", "hidden")}</span>}
                    </div>
                    <div className="truncate text-sm text-slate-500">
                      <code className="text-xs">{x.id}</code> · {x.title.vi} · {x.info}
                      {x.warn && <span className="text-amber-600"> · {x.warn}</span>}
                    </div>
                  </Link>
                  <span className="text-slate-400">›</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
