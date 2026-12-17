import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getTopic, listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../../forms";
import { removeVocab } from "../../actions";
import { TopicForm, WordForm } from "../../forms";
import { VocabMove } from "../../move-buttons";

export default async function TopicAdmin({ params }: PageProps<"/admin/vocab/[level]/[topic]">) {
  await requireUser(["admin"]);
  const p = await params;
  const found = getTopic(p.topic, { includeHidden: true });
  if (!found || found.level.id !== p.level) notFound();
  const { level, topic } = found;
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const base = `/admin/vocab/${level.id}/${topic.id}`;
  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/vocab/${level.id}`} className="text-sm text-slate-500 hover:underline">
          ← {level.code}
        </Link>
        <h1 className="text-3xl font-extrabold">
          {topic.emoji} {topic.title.en}
        </h1>
      </div>
      <section className="card">
        <TopicForm levelId={level.id} levels={levels} topic={topic} />
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Từ ({topic.words.length})</h2>
        <ul className="card divide-y divide-slate-100 py-1">
          {topic.words.map((w, i) => (
            <li key={w.id} className={`flex items-center gap-2 py-2 ${w.hidden ? "opacity-60" : ""}`}>
              <VocabMove kind="word" id={w.id} first={i === 0} last={i === topic.words.length - 1} />
              <span className="w-8 text-center text-2xl">{w.emoji}</span>
              <Link href={`${base}/${encodeURIComponent(w.id)}`} className="min-w-0 flex-1 hover:underline">
                <div>
                  <b>{w.en}</b> {w.ipa && <span className="font-mono text-sm text-sky-700">/{w.ipa}/</span>} {w.pos && <span className="text-xs text-slate-400">{w.pos}</span>}{" "}
                  {w.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs">đang ẩn</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {w.vi} · {w.ja}
                  {!w.ipa && <span className="text-amber-600"> · chưa có phiên âm</span>}
                </div>
              </Link>
              <span className="text-slate-400">›</span>
            </li>
          ))}
        </ul>
        <details className="card" open={topic.words.length === 0}>
          <summary className="cursor-pointer font-bold">＋ Thêm từ</summary>
          <div className="mt-3">
            <WordForm topicId={topic.id} />
          </div>
        </details>
      </section>
      <form action={removeVocab} className="text-right">
        <input type="hidden" name="kind" value="topic" />
        <input type="hidden" name="id" value={topic.id} />
        <input type="hidden" name="back" value={`/admin/vocab/${level.id}`} />
        <ConfirmButton message={`Xóa chủ đề ${topic.title.en} cùng mọi từ bên trong? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa chủ đề</ConfirmButton>
      </form>
    </div>
  );
}
