import { notFound } from "next/navigation";
import { fillAsk, spokenName } from "@/content/kids";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getKidObject } from "@/lib/kid-content";
import { pixabayConfigured } from "@/lib/pixabay";
import { ConfirmButton } from "../../../forms";
import { removeObject } from "../../actions";
import { ImagePicker, ObjectForm } from "../../forms";
import { VideoPicker } from "../../video-picker";

export default async function KidObjectAdmin({ params }: PageProps<"/admin/kids/[cat]/[obj]">) {
  await requireUser(["admin"]);
  const { cat: catId, obj } = await params;
  const found = getKidObject(decodeURIComponent(obj), { includeHidden: true });
  if (!found || found.category.id !== catId) notFound();
  const { category: cat, object: o } = found;
  return (
    <div>
      <PageHead back={{ href: `/admin/kids/${cat.id}`, label: cat.name.vi }} title={o.name.vi} sub={`${o.name.en} · ${o.name.ja}`} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Hình</h2>
        <ImagePicker kind="object" id={o.id} emoji={o.emoji} image={o.image ?? null} english={o.name.en} pixabay={pixabayConfigured()} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Video</h2>
        <VideoPicker id={o.id} video={o.video ?? null} youtube={o.youtube ?? null} display={o.display ?? "image"} />
      </section>
      </div>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Chữ và giọng đọc</h2>
        <p className="text-sm text-slate-500">Bấm Lưu: trang tự tạo giọng AI cho câu mới (vài giây). Khi chưa có, bé nghe giọng của máy.</p>
        <ObjectForm object={{ ...o, categoryId: cat.id }} defaultAsk={fillAsk(cat.ask, spokenName(o))} />
      </section>
      </div>

      <form action={removeObject} className="mt-4 text-right">
        <input type="hidden" name="id" value={o.id} />
        <input type="hidden" name="categoryId" value={cat.id} />
        <ConfirmButton message={`Xóa ${o.name.vi}? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa đồ vật</ConfirmButton>
      </form>
      <SaveBar back={{ href: `/admin/kids/${cat.id}`, label: cat.name.vi }} />
    </div>
  );
}
