import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getDialogue } from "@/lib/lessons";
import { listLevels } from "@/lib/vocab";
import { ConfirmButton } from "../../forms";
import { removeLesson } from "../../lessons/actions";
import { DialogueForm } from "../../lessons/forms";
import { getT } from "@/lib/i18n-server";

export default async function DialogueEdit({ params }: PageProps<"/admin/listening/[id]">) {
  await requireUser(["admin"]);
  const t = await getT();
  const d = getDialogue((await params).id, { includeHidden: true });
  if (!d) notFound();
  const levels = listLevels({ includeHidden: true }).map((x) => ({ id: x.id, code: x.code }));
  const back = { href: "/admin/listening", label: t("Nghe hội thoại", "リスニング", "Listening") };
  return (
    <div>
      <PageHead
        back={back}
        title={`${d.emoji || "🎧"} ${d.title.en}`}
        sub={<code className="text-xs">{d.id}</code>}
        actions={
          <Link href={`/learn/listen/${d.id}`} className="btn bg-white px-4 py-2 text-base ring-1 ring-amber-200 hover:bg-amber-100">
            {t("👁️ Xem trang học", "👁️ 学習ページを見る", "👁️ View learning page")}
          </Link>
        }
      />
      <section className="card">
        <DialogueForm dialogue={d} levels={levels} />
      </section>
      <form action={removeLesson} className="mt-4 text-right">
        <input type="hidden" name="kind" value="listening" />
        <input type="hidden" name="id" value={d.id} />
        <ConfirmButton message={t(`Xóa hội thoại “${d.title.en}”? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`, `会話「${d.title.en}」を削除しますか？一時的にしまうだけなら「非表示」を選んでください。`, `Delete the dialogue “${d.title.en}”? To just put it away, choose "Hide".`)}>{t("Xóa bài", "レッスンを削除", "Delete lesson")}</ConfirmButton>
      </form>
      <SaveBar back={back} />
    </div>
  );
}
