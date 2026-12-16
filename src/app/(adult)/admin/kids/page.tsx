import Link from "next/link";
import { KidPicture } from "@/components/kids/kid-picture";
import { ASK_THE, kidLines } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { listKidCategories } from "@/lib/kid-content";
import { pixabayConfigured } from "@/lib/pixabay";
import { missingAudio, ttsConfigured } from "@/lib/tts-server";
import { AudioButton, CategoryForm } from "./forms";
import { MoveButtons } from "./move-buttons";

export default async function KidContentPage() {
  await requireUser(["admin"]);
  const categories = listKidCategories({ includeHidden: true });
  const missing = missingAudio(kidLines(categories)).length;
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-sm text-slate-500 hover:underline">
          ← Quản lý
        </Link>
        <h1 className="text-3xl font-extrabold">📚 Nội dung khu bé</h1>
        <p className="text-sm text-slate-500">Sửa tên, đổi hình, thêm hoặc ẩn danh mục và đồ vật. Thay đổi hiện ngay ở khu bé.</p>
      </div>

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">Trạng thái</h2>
        <p>
          🎙️ Giọng AI:{" "}
          {missing ? <b className="text-amber-700">còn {missing} câu chưa có (đang dùng giọng của máy)</b> : <b className="text-emerald-700">đủ mọi câu</b>}
          {!ttsConfigured() && <span className="text-slate-500"> · chưa có GOOGLE_TTS_KEY trên server, câu mới sẽ dùng giọng của máy</span>}
        </p>
        <p>🔍 Tìm ảnh Pixabay: {pixabayConfigured() ? <b className="text-emerald-700">sẵn sàng</b> : <span className="text-slate-500">chưa có PIXABAY_KEY trên server</span>}</p>
        {missing > 0 && ttsConfigured() && <AudioButton />}
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">Danh mục</h2>
        <ul className="space-y-2">
          {categories.map((c, i) => (
            <li key={c.id} className={`card flex items-center gap-3 py-3 ${c.hidden ? "opacity-60" : ""}`}>
              <MoveButtons kind="category" id={c.id} first={i === 0} last={i === categories.length - 1} />
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl" style={{ background: c.color }}>
                <KidPicture item={c} className="h-11 w-11" />
              </span>
              <Link href={`/admin/kids/${c.id}`} className="min-w-0 flex-1 hover:underline">
                <div className="font-bold">
                  {c.name.vi} {c.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">đang ẩn</span>}
                </div>
                <div className="truncate text-sm text-slate-500">
                  {c.name.en} · {c.name.ja} · {c.objects.length} đồ vật
                </div>
              </Link>
              <Link href={`/admin/kids/${c.id}`} className="text-slate-400" aria-label={`Sửa ${c.name.vi}`}>
                ✎
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <details className="card">
        <summary className="cursor-pointer text-xl font-bold">＋ Thêm danh mục</summary>
        <div className="mt-4">
          <CategoryForm category={{ emoji: "⭐", color: "#fde68a", ask: ASK_THE }} />
        </div>
      </details>
    </div>
  );
}
