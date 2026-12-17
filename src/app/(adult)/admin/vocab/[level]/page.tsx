import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getLevel, listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../forms";
import { removeVocab } from "../actions";
import { LevelForm, TopicForm } from "../forms";
import { VocabMove } from "../move-buttons";

export default async function LevelAdmin({ params }: PageProps<"/admin/vocab/[level]">) {
  await requireUser(["admin"]);
  const level = getLevel((await params).level, { includeHidden: true });
  if (!level) notFound();
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  return (
    <div>
      <PageHead back={{ href: "/admin/vocab", label: "Từ vựng" }} title={level.code} sub={level.name.vi} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <section className="card">
        <LevelForm level={level} />
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Chủ đề</h2>
        {level.topics.length === 0 && <p className="text-sm text-slate-500">Chưa có chủ đề.</p>}
        <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
          {level.topics.map((t, i) => (
            <li key={t.id} className={`card flex items-center gap-3 py-3 ${t.hidden ? "opacity-60" : ""}`}>
              <VocabMove kind="topic" id={t.id} first={i === 0} last={i === level.topics.length - 1} />
              <span className="w-10 text-center text-3xl">{t.emoji}</span>
              <Link href={`/admin/vocab/${level.id}/${t.id}`} className="min-w-0 flex-1 hover:underline">
                <div className="font-bold">
                  {t.title.en} {t.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">đang ẩn</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {t.title.vi} · {t.title.ja} · {t.words.length} từ
                </div>
              </Link>
              <span className="text-slate-400">›</span>
            </li>
          ))}
        </ul>
        <details className="card">
          <summary className="cursor-pointer font-bold">＋ Thêm chủ đề</summary>
          <div className="mt-3">
            <TopicForm levelId={level.id} levels={levels} />
          </div>
        </details>
      </section>
      </div>
      <form action={removeVocab} className="mt-4 text-right">
        <input type="hidden" name="kind" value="level" />
        <input type="hidden" name="id" value={level.id} />
        <input type="hidden" name="back" value="/admin/vocab" />
        <ConfirmButton message={`Xóa cấp độ ${level.code} cùng mọi chủ đề, từ, bài ngữ pháp và bài đọc bên trong? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa cấp độ</ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/vocab", label: "Từ vựng" }} />
    </div>
  );
}
