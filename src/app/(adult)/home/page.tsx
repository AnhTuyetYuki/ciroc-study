import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";

export default async function Home() {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getStats(user.id);
  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-5xl">{user.avatar}</span>
        <div>
          <h1 className="text-2xl font-extrabold">Hi, {user.name}!</h1>
          <p className="text-sm text-slate-500">Hôm nay đã trả lời {s.today} câu</p>
        </div>
        <div className="ml-auto flex gap-2">
          <div className="card px-4 py-2 text-center">
            <div className="text-xl font-extrabold text-orange-500">🔥 {s.streak}</div>
            <div className="text-xs text-slate-500">ngày liên tục</div>
          </div>
          <div className="card px-4 py-2 text-center">
            <div className="text-xl font-extrabold text-amber-500">⭐ {s.totalMastered}</div>
            <div className="text-xs text-slate-500">từ đã thuộc</div>
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/learn" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📖</div>
          <div className="mt-2 text-lg font-bold">Từ vựng</div>
          <div className="text-sm text-slate-500">Thẻ học, trò chơi và ôn tập ngắt quãng</div>
        </Link>
        <Link href="/kids/start" className="card transition hover:-translate-y-1">
          <div className="text-4xl">🧸</div>
          <div className="mt-2 text-lg font-bold">Khu bé</div>
          <div className="text-sm text-slate-500">Học và chơi cùng con (Kevin, Lily, Mai, Umi)</div>
        </Link>
        <Link href="/learn/ipa" className="card transition hover:-translate-y-1">
          <div className="text-4xl">🔤</div>
          <div className="mt-2 text-lg font-bold">Phát âm (IPA)</div>
          <div className="text-sm text-slate-500">44 âm, cách đặt miệng, luyện nghe cặp từ dễ nhầm</div>
        </Link>
        <Link href="/learn/grammar" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📘</div>
          <div className="mt-2 text-lg font-bold">Ngữ pháp</div>
          <div className="text-sm text-slate-500">Cấu trúc, giải thích Việt/Nhật, câu ví dụ có đọc mẫu, bài tập</div>
        </Link>
        <Link href="/learn/read" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📰</div>
          <div className="mt-2 text-lg font-bold">Đọc hiểu</div>
          <div className="text-sm text-slate-500">Nghe đọc mẫu, chữ sáng theo giọng, chạm từ xem nghĩa, câu hỏi</div>
        </Link>
        <Link href="/learn/stats" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📊</div>
          <div className="mt-2 text-lg font-bold">Thống kê</div>
          <div className="text-sm text-slate-500">Từ đã thuộc, từ hay sai, lịch sử làm bài</div>
        </Link>
      </div>
      <p className="text-sm text-slate-500">Sắp có: bài kiểm tra tổng hợp, nhiệm vụ mỗi ngày.</p>
    </div>
  );
}
