import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getReading } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../forms";
import { removeLesson } from "../../lessons/actions";
import { ReadingForm } from "../../lessons/forms";

export default async function ReadingEdit({ params }: PageProps<"/admin/reading/[id]">) {
  await requireUser(["admin"]);
  const r = getReading((await params).id, { includeHidden: true });
  if (!r) notFound();
  const levels = listLevels({ includeHidden: true }).map((x) => ({ id: x.id, code: x.code }));
  return (
    <div>
      <PageHead
        back={{ href: "/admin/reading", label: "Đọc hiểu" }}
        title={`${r.emoji || "📰"} ${r.title.en}`}
        sub={<code className="text-xs">{r.id}</code>}
        actions={
          <Link href={`/learn/read/${r.id}`} className="btn bg-white px-4 py-2 text-base ring-1 ring-amber-200 hover:bg-amber-100">
            👁️ Xem trang học
          </Link>
        }
      />
      <section className="card">
        <ReadingForm reading={r} levels={levels} />
      </section>
      <form action={removeLesson} className="mt-4 text-right">
        <input type="hidden" name="kind" value="reading" />
        <input type="hidden" name="id" value={r.id} />
        <ConfirmButton message={`Xóa bài đọc “${r.title.en}”? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa bài</ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/reading", label: "Đọc hiểu" }} />
    </div>
  );
}
