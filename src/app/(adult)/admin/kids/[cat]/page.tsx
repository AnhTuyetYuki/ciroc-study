import Link from "next/link";
import { notFound } from "next/navigation";
import { KidPicture } from "@/components/kids/kid-picture";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getKidCategory } from "@/lib/kid-content";
import { pixabayConfigured } from "@/lib/pixabay";
import { ConfirmButton } from "../../forms";
import { removeCategory } from "../actions";
import { CategoryForm, ImagePicker, ObjectForm } from "../forms";
import { MoveButtons } from "../move-buttons";
import { Sortable } from "../sortable";
import { getT } from "@/lib/i18n-server";

export default async function KidCategoryAdmin({ params }: PageProps<"/admin/kids/[cat]">) {
  await requireUser(["admin"]);
  const t = await getT();
  const { cat: id } = await params;
  const cat = getKidCategory(id, { includeHidden: true });
  if (!cat) notFound();
  return (
    <div>
      <PageHead
        back={{ href: "/admin/kids", label: t("Nội dung khu bé", "こどもエリアの内容", "Kids area content") }}
        title={
          <span className="flex items-center gap-2">
            <KidPicture item={cat} className="h-8 w-8" /> {t(cat.name.vi, cat.name.ja, cat.name.en)}
          </span>
        }
        sub={`${cat.objects.length} ${t("đồ vật", "個", "objects")}`}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Đồ vật", "もの", "Objects")} ({cat.objects.length})</h2>
        <Sortable
          kind="object"
          className="grid gap-2 md:grid-cols-2"
          items={cat.objects.map((o, i) => ({
            id: o.id,
            className: `flex items-center gap-3 rounded-2xl bg-amber-50/60 p-2 ${o.hidden ? "opacity-60" : ""}`,
            node: (
              <>
              <MoveButtons kind="object" id={o.id} first={i === 0} last={i === cat.objects.length - 1} />
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white">
                <KidPicture item={o} className="h-12 w-12" />
              </span>
              <Link href={`/admin/kids/${cat.id}/${encodeURIComponent(o.id)}`} className="min-w-0 flex-1 hover:underline">
                <div className="font-bold">
                  {t(o.name.vi, o.name.ja, o.name.en)} {o.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">{t("đang ẩn", "非表示", "hidden")}</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {o.name.en} · {o.name.ja}
                  {!o.image && ` · ${t("chưa có ảnh", "画像なし", "no picture")}`}
                </div>
              </Link>
              <Link href={`/admin/kids/${cat.id}/${encodeURIComponent(o.id)}`} className="text-slate-400" aria-label={`${t("Sửa", "編集", "Edit")} ${t(o.name.vi, o.name.ja, o.name.en)}`}>
                ✎
              </Link>
              </>
            ),
          }))}
        />
        <details className="rounded-2xl bg-slate-50 p-3">
          <summary className="cursor-pointer font-bold">{t("＋ Thêm đồ vật", "＋ ものを追加", "＋ Add object")}</summary>
          <p className="mt-2 text-sm text-slate-500">{t("Thêm xong sẽ mở trang của đồ vật để chọn ảnh và điền thêm tiếng kêu, câu hỏi.", "追加すると、そのもののページが開き、画像を選んだり鳴き声・質問を入力したりできます。", "After adding, the object’s page opens so you can pick a picture and fill in the sound and question.")}</p>
          <div className="mt-3">
            <ObjectForm object={{ categoryId: cat.id, emoji: "⭐" }} compact />
          </div>
        </details>
      </section>

      <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Hình danh mục", "カテゴリーの画像", "Category picture")}</h2>
        <ImagePicker kind="category" id={cat.id} emoji={cat.emoji} image={cat.image ?? null} english={cat.name.en} pixabay={pixabayConfigured()} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Thông tin danh mục", "カテゴリーの情報", "Category details")}</h2>
        <CategoryForm category={cat} />
      </section>
      </div>
      </div>

      <form action={removeCategory} className="mt-4 text-right">
        <input type="hidden" name="id" value={cat.id} />
        <ConfirmButton message={t(`Xóa danh mục ${cat.name.vi} và ${cat.objects.length} đồ vật trong đó? Nhãn dán bé đã nhận ở danh mục này cũng không còn hiện. Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`, `カテゴリー「${cat.name.ja}」と中の ${cat.objects.length} 個を削除しますか？このカテゴリーで集めたシールも表示されなくなります。一時的にしまうだけなら「非表示」を選んでください。`, `Delete the category ${cat.name.en} and its ${cat.objects.length} objects? Stickers earned in it will no longer show. To just put it away, choose "Hide".`)}>
          {t("Xóa danh mục", "カテゴリーを削除", "Delete category")}
        </ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/kids", label: t("Nội dung khu bé", "こどもエリアの内容", "Kids area content") }} />
    </div>
  );
}
