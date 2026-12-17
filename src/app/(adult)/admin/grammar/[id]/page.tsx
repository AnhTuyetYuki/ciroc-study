import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getGrammar } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../forms";
import { removeLesson } from "../../lessons/actions";
import { GrammarForm } from "../../lessons/forms";

export default async function GrammarEdit({ params }: PageProps<"/admin/grammar/[id]">) {
  await requireUser(["admin"]);
  const l = getGrammar((await params).id, { includeHidden: true });
  if (!l) notFound();
  const levels = listLevels({ includeHidden: true }).map((x) => ({ id: x.id, code: x.code }));
  return (
    <div>
      <PageHead
        back={{ href: "/admin/grammar", label: "Ngữ pháp" }}
        title={`📘 ${l.title.en}`}
        sub={<code className="text-xs">{l.id}</code>}
        actions={
          <Link href={`/learn/grammar/${l.id}`} className="btn bg-white px-4 py-2 text-base ring-1 ring-amber-200 hover:bg-amber-100">
            👁️ Xem trang học
          </Link>
        }
      />
      <section className="card">
        <GrammarForm lesson={l} levels={levels} />
      </section>
      <form action={removeLesson} className="mt-4 text-right">
        <input type="hidden" name="kind" value="grammar" />
        <input type="hidden" name="id" value={l.id} />
        <ConfirmButton message={`Xóa bài “${l.title.en}”? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa bài</ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/grammar", label: "Ngữ pháp" }} />
    </div>
  );
}
