import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getTopic, listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../../forms";
import { removeVocab } from "../../actions";
import { TopicForm, WordForm } from "../../forms";
import { VocabMove } from "../../move-buttons";
import { getT } from "@/lib/i18n-server";

export default async function TopicAdmin({ params }: PageProps<"/admin/vocab/[level]/[topic]">) {
  await requireUser(["admin"]);
  const t = await getT();
  const p = await params;
  const found = getTopic(p.topic, { includeHidden: true });
  if (!found || found.level.id !== p.level) notFound();
  const { level, topic } = found;
  const levels = listLevels({ includeHidden: true }).map((l) => ({ id: l.id, code: l.code }));
  const base = `/admin/vocab/${level.id}/${topic.id}`;
  return (
    <div>
      <PageHead
        back={{ href: `/admin/vocab/${level.id}`, label: level.code }}
        title={
          <>
            {topic.emoji} {topic.title.en}
          </>
        }
        sub={`${topic.words.length} ${t("từ", "語", "words")}`}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <section className="card">
        <TopicForm levelId={level.id} levels={levels} topic={topic} />
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">{t("Từ", "単語", "Words")} ({topic.words.length})</h2>
        <ul className="grid gap-x-4 rounded-2xl bg-white px-3 py-1 shadow-sm ring-1 ring-black/5 xl:grid-cols-2">
          {topic.words.map((w, i) => (
            <li key={w.id} className={`flex items-center gap-2 border-b border-slate-100 py-1.5 ${w.hidden ? "opacity-60" : ""}`}>
              <VocabMove kind="word" id={w.id} first={i === 0} last={i === topic.words.length - 1} />
              <span className="w-8 text-center text-2xl">{w.emoji}</span>
              <Link href={`${base}/${encodeURIComponent(w.id)}`} className="min-w-0 flex-1 hover:underline">
                <div>
                  <b>{w.en}</b> {w.ipa && <span className="font-mono text-sm text-sky-700">/{w.ipa}/</span>} {w.pos && <span className="text-xs text-slate-400">{w.pos}</span>}{" "}
                  {w.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs">{t("đang ẩn", "非表示", "hidden")}</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {w.vi} · {w.ja}
                  {!w.ipa && <span className="text-amber-600"> · {t("chưa có phiên âm", "発音記号なし", "no IPA")}</span>}
                </div>
              </Link>
              <span className="text-slate-400">›</span>
            </li>
          ))}
        </ul>
        <details className="card" open={topic.words.length === 0}>
          <summary className="cursor-pointer font-bold">{t("＋ Thêm từ", "＋ 単語を追加", "＋ Add word")}</summary>
          <div className="mt-3">
            <WordForm topicId={topic.id} />
          </div>
        </details>
      </section>
      </div>
      <form action={removeVocab} className="mt-4 text-right">
        <input type="hidden" name="kind" value="topic" />
        <input type="hidden" name="id" value={topic.id} />
        <input type="hidden" name="back" value={`/admin/vocab/${level.id}`} />
        <ConfirmButton message={t(`Xóa chủ đề ${topic.title.en} cùng mọi từ bên trong? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`, `トピック ${topic.title.en} と中の単語をすべて削除しますか？一時的にしまうだけなら「非表示」を選んでください。`, `Delete the topic ${topic.title.en} with all its words? To just put it away, choose "Hide".`)}>{t("Xóa chủ đề", "トピックを削除", "Delete topic")}</ConfirmButton>
      </form>
      <SaveBar back={{ href: `/admin/vocab/${level.id}`, label: level.code }} />
    </div>
  );
}
