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
import { getT } from "@/lib/i18n-server";

export default async function KidObjectAdmin({ params }: PageProps<"/admin/kids/[cat]/[obj]">) {
  await requireUser(["admin"]);
  const t = await getT();
  const { cat: catId, obj } = await params;
  const found = getKidObject(decodeURIComponent(obj), { includeHidden: true });
  if (!found || found.category.id !== catId) notFound();
  const { category: cat, object: o } = found;
  return (
    <div>
      <PageHead back={{ href: `/admin/kids/${cat.id}`, label: t(cat.name.vi, cat.name.ja, cat.name.en) }} title={t(o.name.vi, o.name.ja, o.name.en)} sub={`${o.name.en} · ${o.name.ja} · ${o.name.vi}`} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Hình", "画像", "Picture")}</h2>
        <ImagePicker kind="object" id={o.id} emoji={o.emoji} image={o.image ?? null} english={o.name.en} pixabay={pixabayConfigured()} />
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Video", "動画", "Video")}</h2>
        <VideoPicker id={o.id} video={o.video ?? null} youtube={o.youtube ?? null} display={o.display ?? "image"} />
      </section>
      </div>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("Chữ và giọng đọc", "文字と読み上げ", "Text and voice")}</h2>
        <p className="text-sm text-slate-500">{t("Bấm Lưu: trang tự tạo giọng AI cho câu mới (vài giây). Khi chưa có, bé nghe giọng của máy.", "保存すると新しい文の AI 音声を自動で作ります（数秒）。できるまでは端末の音声になります。", "On Save, AI voice is made for new lines (a few seconds). Until then the device voice is used.")}</p>
        <ObjectForm object={{ ...o, categoryId: cat.id }} defaultAsk={fillAsk(cat.ask, spokenName(o))} />
      </section>
      </div>

      <form action={removeObject} className="mt-4 text-right">
        <input type="hidden" name="id" value={o.id} />
        <input type="hidden" name="categoryId" value={cat.id} />
        <ConfirmButton message={t(`Xóa ${o.name.vi}? Nếu chỉ muốn tạm cất đi, hãy chọn "Ẩn".`, `「${o.name.ja}」を削除しますか？一時的にしまうだけなら「非表示」を選んでください。`, `Delete ${o.name.en}? To just put it away, choose "Hide".`)}>{t("Xóa đồ vật", "ものを削除", "Delete object")}</ConfirmButton>
      </form>
      <SaveBar back={{ href: `/admin/kids/${cat.id}`, label: t(cat.name.vi, cat.name.ja, cat.name.en) }} />
    </div>
  );
}
