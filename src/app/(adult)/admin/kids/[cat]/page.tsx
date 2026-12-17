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

export default async function KidCategoryAdmin({ params }: PageProps<"/admin/kids/[cat]">) {
  await requireUser(["admin"]);
  const { cat: id } = await params;
  const cat = getKidCategory(id, { includeHidden: true });
  if (!cat) notFound();
  return (
    <div>
      <PageHead
        back={{ href: "/admin/kids", label: "Nội dung khu bé" }}
        title={
          <span className="flex items-center gap-2">
            <KidPicture item={cat} className="h-8 w-8" /> {cat.name.vi}
          </span>
        }
        sub={`${cat.objects.length} đồ vật`}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Đồ vật ({cat.objects.length})</h2>
        <ul className="grid gap-2 md:grid-cols-2">
          {cat.objects.map((o, i) => (
            <li key={o.id} className={`flex items-center gap-3 rounded-2xl bg-amber-50/60 p-2 ${o.hidden ? "opacity-60" : ""}`}>
              <MoveButtons kind="object" id={o.id} first={i === 0} last={i === cat.objects.length - 1} />
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white">
                <KidPicture item={o} className="h-12 w-12" />
              </span>
              <Link href={`/admin/kids/${cat.id}/${encodeURIComponent(o.id)}`} className="min-w-0 flex-1 hover:underline">
                <div className="font-bold">
                  {o.name.vi} {o.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">đang ẩn</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {o.name.en} · {o.name.ja}
                  {!o.image && " · chưa có ảnh"}
                </div>
              </Link>
              <Link href={`/admin/kids/${cat.id}/${encodeURIComponent(o.id)}`} className="text-slate-400" aria-label={`Sửa ${o.name.vi}`}>
                ✎
              </Link>
            </li>
          ))}
        </ul>
        <details className="rounded-2xl bg-slate-50 p-3">
          <summary className="cursor-pointer font-bold">＋ Thêm đồ vật</summary>
          <p className="mt-2 text-sm text-slate-500">Thêm xong sẽ mở trang của đồ vật để chọn ảnh và điền thêm tiếng kêu, câu hỏi.</p>
          <div className="mt-3">
            <ObjectForm object={{ categoryId: cat.id, emoji: "⭐" }} compact />
          </div>
        </details>
      </section>

      <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Hình danh mục</h2>
        <ImagePicker kind="category" id={cat.id} emoji={cat.emoji} image={cat.image ?? null} english={cat.name.en} pixabay={pixabayConfigured()} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Thông tin danh mục</h2>
        <CategoryForm category={cat} />
      </section>
      </div>
      </div>

      <form action={removeCategory} className="mt-4 text-right">
        <input type="hidden" name="id" value={cat.id} />
        <ConfirmButton message={`Xóa danh mục ${cat.name.vi} và ${cat.objects.length} đồ vật trong đó? Nhãn dán bé đã nhận ở danh mục này cũng không còn hiện. Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>
          Xóa danh mục
        </ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/kids", label: "Nội dung khu bé" }} />
    </div>
  );
}
