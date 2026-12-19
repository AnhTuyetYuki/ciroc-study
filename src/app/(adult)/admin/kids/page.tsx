import Link from "next/link";
import { KidPicture } from "@/components/kids/kid-picture";
import { ASK_THE } from "@/content/kids";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { listKidCategories } from "@/lib/kid-content";
import { pixabayConfigured } from "@/lib/pixabay";
import { missingAudio, ttsConfigured } from "@/lib/tts-server";
import { AudioButton, CategoryForm } from "./forms";
import { MoveButtons } from "./move-buttons";
import { Sortable } from "./sortable";
import { getT } from "@/lib/i18n-server";

export default async function KidContentPage() {
  await requireUser(["admin"]);
  const t = await getT();
  const categories = listKidCategories({ includeHidden: true });
  const missing = missingAudio().length;
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }} title={t("📚 Nội dung khu bé", "📚 こどもエリアの内容", "📚 Kids area content")} sub={t("Sửa tên, đổi hình, thêm hoặc ẩn. Thay đổi hiện ngay ở khu bé.", "名前・画像の変更、追加、非表示。変更はすぐにこどもエリアに反映されます。", "Edit names and pictures, add or hide. Changes show in the kids area right away.")} />

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">{t("Trạng thái", "状態", "Status")}</h2>
        <p>
          {t("🎙️ Giọng AI:", "🎙️ AI 音声：", "🎙️ AI voice:")}{" "}
          {missing ? <b className="text-amber-700">{t(`còn ${missing} câu chưa có (đang dùng giọng của máy)`, `未作成 ${missing} 文（端末の音声を使用中）`, `${missing} lines missing (using the device voice)`)}</b> : <b className="text-emerald-700">{t("đủ mọi câu", "すべてそろっています", "all lines ready")}</b>}
          {!ttsConfigured() && <span className="text-slate-500"> · {t("chưa có GOOGLE_TTS_KEY trên server, câu mới sẽ dùng giọng của máy", "サーバーに GOOGLE_TTS_KEY がないため、新しい文は端末の音声になります", "GOOGLE_TTS_KEY not set on the server, new lines use the device voice")}</span>}
        </p>
        <p>{t("🔍 Tìm ảnh Pixabay:", "🔍 Pixabay 画像検索：", "🔍 Pixabay search:")} {pixabayConfigured() ? <b className="text-emerald-700">{t("sẵn sàng", "利用できます", "ready")}</b> : <span className="text-slate-500">{t("chưa có PIXABAY_KEY trên server", "サーバーに PIXABAY_KEY がありません", "PIXABAY_KEY not set on the server")}</span>}</p>
        {missing > 0 && ttsConfigured() && <AudioButton />}
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">{t("Danh mục", "カテゴリー", "Categories")}</h2>
        <p className="text-sm text-slate-500">{t("Giữ nút ⠿ rồi kéo để đổi thứ tự (hoặc dùng ▲▼).", "⠿ を押したままドラッグして並べ替えます（▲▼ も使えます）。", "Hold ⠿ and drag to reorder (or use ▲▼).")}</p>
        <Sortable
          kind="category"
          className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3"
          items={categories.map((c, i) => ({
            id: c.id,
            className: `card flex items-center gap-3 py-3 ${c.hidden ? "opacity-60" : ""}`,
            node: (
              <>
              <MoveButtons kind="category" id={c.id} first={i === 0} last={i === categories.length - 1} />
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl" style={{ background: c.color }}>
                <KidPicture item={c} className="h-11 w-11" />
              </span>
              <Link href={`/admin/kids/${c.id}`} className="min-w-0 flex-1 hover:underline">
                <div className="font-bold">
                  {t(c.name.vi, c.name.ja, c.name.en)} {c.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">{t("đang ẩn", "非表示", "hidden")}</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {c.name.en} · {c.name.ja} · {c.objects.length} {t("đồ vật", "個", "objects")}
                </div>
              </Link>
              <Link href={`/admin/kids/${c.id}`} className="text-slate-400" aria-label={`${t("Sửa", "編集", "Edit")} ${t(c.name.vi, c.name.ja, c.name.en)}`}>
                ✎
              </Link>
              </>
            ),
          }))}
        />
      </section>

      <details className="card">
        <summary className="cursor-pointer text-xl font-bold">{t("＋ Thêm danh mục", "＋ カテゴリーを追加", "＋ Add category")}</summary>
        <div className="mt-4">
          <CategoryForm category={{ emoji: "⭐", color: "#fde68a", ask: ASK_THE }} />
        </div>
      </details>
    </div>
  );
}
