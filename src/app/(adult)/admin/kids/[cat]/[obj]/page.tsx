import Link from "next/link";
import { notFound } from "next/navigation";
import { fillAsk, spokenName } from "@/content/kids";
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
    <div className="space-y-6">
      <div>
        <Link href={`/admin/kids/${cat.id}`} className="text-sm text-slate-500 hover:underline">
          ← {cat.name.vi}
        </Link>
        <h1 className="text-3xl font-extrabold">{o.name.vi}</h1>
        <p className="text-sm text-slate-500">
          {o.name.en} · {o.name.ja}
        </p>
      </div>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Hình</h2>
        <ImagePicker kind="object" id={o.id} emoji={o.emoji} image={o.image ?? null} english={o.name.en} pixabay={pixabayConfigured()} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Video</h2>
        <VideoPicker id={o.id} video={o.video ?? null} youtube={o.youtube ?? null} display={o.display ?? "image"} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Chữ và giọng đọc</h2>
        <p className="text-sm text-slate-500">Bấm Lưu: trang tự tạo giọng AI cho câu mới (vài giây). Khi chưa có, bé nghe giọng của máy.</p>
        <ObjectForm object={{ ...o, categoryId: cat.id }} defaultAsk={fillAsk(cat.ask, spokenName(o))} />
      </section>

      <form action={removeObject} className="text-right">
        <input type="hidden" name="id" value={o.id} />
        <input type="hidden" name="categoryId" value={cat.id} />
        <ConfirmButton message={`Xóa ${o.name.vi}? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`}>Xóa đồ vật</ConfirmButton>
      </form>
    </div>
  );
}
