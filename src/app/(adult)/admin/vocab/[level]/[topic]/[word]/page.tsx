import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getWordEntry } from "@/lib/vocab";
import { ConfirmButton } from "../../../../forms";
import { removeVocab } from "../../../actions";
import { WordForm } from "../../../forms";

export default async function WordAdmin({ params }: PageProps<"/admin/vocab/[level]/[topic]/[word]">) {
  await requireUser(["admin"]);
  const p = await params;
  const found = getWordEntry(decodeURIComponent(p.word), { includeHidden: true });
  if (!found || found.topic.id !== p.topic) notFound();
  const { level, topic, word } = found;
  const back = `/admin/vocab/${level.id}/${topic.id}`;
  return (
    <div className="space-y-6">
      <div>
        <Link href={back} className="text-sm text-slate-500 hover:underline">
          ← {level.code} · {topic.title.en}
        </Link>
        <h1 className="text-3xl font-extrabold">{word.en}</h1>
      </div>
      <section className="card">
        <WordForm topicId={topic.id} word={word} />
      </section>
      <form action={removeVocab} className="text-right">
        <input type="hidden" name="kind" value="word" />
        <input type="hidden" name="id" value={word.id} />
        <input type="hidden" name="back" value={back} />
        <ConfirmButton message={`Xóa từ “${word.en}”? Tiến độ học từ này cũng mất. Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa từ</ConfirmButton>
      </form>
    </div>
  );
}
