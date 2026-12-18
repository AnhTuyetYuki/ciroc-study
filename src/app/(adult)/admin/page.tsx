import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { stickerCounts } from "@/lib/kids-data";
import { AVATARS, listUsers, ROLE_LABEL } from "@/lib/users";
import { openKidMode, removeUser } from "./actions";
import { ConfirmButton, UserForm } from "./forms";

export default async function AdminPage() {
  const { user: me } = await requireUser(["admin"]);
  const users = listUsers();
  const stickers = stickerCounts();
  return (
    <div>
      <PageHead title="⚙️ Quản lý" />
      <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
      <Link href="/admin/kids" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📚</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Nội dung khu bé</span>
          <span className="block text-sm text-slate-500">Sửa tên, đổi hình (tìm ảnh Pixabay hoặc tải ảnh lên), thêm hoặc ẩn đồ vật</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/vocab" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📗</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Từ vựng</span>
          <span className="block text-sm text-slate-500">Cấp độ, chủ đề, từ, phát âm IPA, cặp từ và giọng đọc của khu người lớn</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/grammar" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📘</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Ngữ pháp</span>
          <span className="block text-sm text-slate-500">Bài ngữ pháp theo cấp độ: cấu trúc, giải thích, ví dụ, bài tập</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/reading" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">📰</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Đọc hiểu</span>
          <span className="block text-sm text-slate-500">Bài đọc, bản dịch, từ mới, câu hỏi</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>

      <Link href="/admin/characters" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">🧸</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Nhân vật</span>
          <span className="block text-sm text-slate-500">Đổi giọng và câu thoại của Kevin, Lily, Mai, Umi</span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Tài khoản gia đình</h2>
        <div className="grid items-start gap-3 lg:grid-cols-2">
        {users.map((u) => (
          <details key={u.id} className="card">
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <span className="text-4xl">{u.avatar}</span>
              <div className="flex-1">
                <div className="font-bold">
                  {u.name} {u.id === me.id && <span className="text-xs font-normal text-slate-400">(bạn)</span>}
                </div>
                <div className="text-sm text-slate-500">
                  ID: {u.loginId} · {ROLE_LABEL[u.role]}
                  {u.role === "kid" && ` · 🧺 ${stickers.get(u.id) ?? 0} nhãn dán`}
                </div>
              </div>
              {u.role === "kid" && (
                <form action={openKidMode}>
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn bg-emerald-400 px-3 py-2 text-base text-white hover:bg-emerald-500">🧸 Mở cho bé</button>
                </form>
              )}
              <span className="text-slate-400">✎</span>
            </summary>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <UserForm user={u} avatars={AVATARS} />
              {u.id !== me.id && (
                <form action={removeUser} className="mt-3 text-right">
                  <input type="hidden" name="id" value={u.id} />
                  <ConfirmButton message={`Xóa tài khoản ${u.name}? Toàn bộ tiến độ học sẽ mất.`}>Xóa tài khoản</ConfirmButton>
                </form>
              )}
            </div>
          </details>
        ))}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
      <details className="card">
        <summary className="cursor-pointer text-xl font-bold">＋ Thêm tài khoản</summary>
        <div className="mt-3">
          <UserForm avatars={AVATARS} />
        </div>
      </details>

      <section className="card space-y-2 text-sm text-slate-600">
        <h2 className="text-base font-bold text-slate-800">Cách dùng khu bé trên iPad</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Đăng nhập bằng tài khoản của bạn trên iPad.</li>
          <li>Bấm <b>🧸 Mở cho bé</b> ở tài khoản của bé. iPad sẽ ở khu bé cho tới khi bạn thoát.</li>
          <li>Muốn thoát hoặc đổi cài đặt: bấm nút ⚙️ ở góc dưới bên phải và giải phép tính.</li>
          <li>Nên thêm trang vào màn hình chính (Chia sẻ → Thêm vào MH chính) và bật <b>Truy cập được hướng dẫn</b> của iPad để bé không thoát ra ứng dụng khác.</li>
        </ol>
      </section>
      </div>
      </div>
      <SaveBar />
    </div>
  );
}
