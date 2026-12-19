import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getWordEntry } from "@/lib/vocab";
import { ConfirmButton } from "../../../../forms";
import { removeVocab } from "../../../actions";
import { WordForm } from "../../../forms";
import { getT } from "@/lib/i18n-server";

export default async function WordAdmin({ params }: PageProps<"/admin/vocab/[level]/[topic]/[word]">) {
  await requireUser(["admin"]);
  const t = await getT();
  const p = await params;
  const found = getWordEntry(decodeURIComponent(p.word), { includeHidden: true });
  if (!found || found.topic.id !== p.topic) notFound();
  const { level, topic, word } = found;
  const back = `/admin/vocab/${level.id}/${topic.id}`;
  return (
    <div>
      <PageHead back={{ href: back, label: `${level.code} · ${topic.title.en}` }} title={word.en} />
      <section className="card">
        <WordForm topicId={topic.id} word={word} />
      </section>
      <form action={removeVocab} className="mt-4 text-right">
        <input type="hidden" name="kind" value="word" />
        <input type="hidden" name="id" value={word.id} />
        <input type="hidden" name="back" value={back} />
        <ConfirmButton message={t(`Xóa từ “${word.en}”? Tiến độ học từ này cũng mất. Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`, `単語「${word.en}」を削除しますか？この単語の学習記録も消えます。一時的にしまうだけなら「非表示」を選んでください。`, `Delete the word “${word.en}”? Its learning progress is lost too. To just put it away, choose "Hide".`)}>{t("Xóa từ", "単語を削除", "Delete word")}</ConfirmButton>
      </form>
      <SaveBar back={{ href: back, label: topic.title.en }} />
    </div>
  );
}
