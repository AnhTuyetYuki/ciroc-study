import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="space-y-6">
      <div>
        <Link href="/admin/vocab" className="text-sm text-slate-500 hover:underline">
          ← Từ vựng
        </Link>
        <h1 className="text-3xl font-extrabold">
          {level.code} <span className="text-lg font-normal text-slate-500">{level.name.vi}</span>
        </h1>
      </div>
      <section className="card">
        <LevelForm level={level} />
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Chủ đề</h2>
        {level.topics.length === 0 && <p className="text-sm text-slate-500">Chưa có chủ đề.</p>}
        <ul className="space-y-2">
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
      <form action={removeVocab} className="text-right">
        <input type="hidden" name="kind" value="level" />
        <input type="hidden" name="id" value={level.id} />
        <input type="hidden" name="back" value="/admin/vocab" />
        <ConfirmButton message={`Xóa cấp độ ${level.code} cùng mọi chủ đề và từ bên trong? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa cấp độ</ConfirmButton>
      </form>
    </div>
  );
}
