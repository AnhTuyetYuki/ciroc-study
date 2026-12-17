import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";

export default async function Home() {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getStats(user.id);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="text-6xl">{user.avatar}</span>
        <div>
          <h1 className="text-3xl font-extrabold">Hi, {user.name}!</h1>
          <p className="text-slate-500">Hôm nay đã trả lời {s.today} câu</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card text-center">
          <div className="text-3xl font-extrabold text-orange-500">🔥 {s.streak}</div>
          <div className="text-sm text-slate-500">ngày học liên tục</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-extrabold text-amber-500">⭐ {s.totalMastered}</div>
          <div className="text-sm text-slate-500">từ đã thuộc</div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/learn" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📖</div>
          <div className="mt-2 text-lg font-bold">Từ vựng</div>
          <div className="text-sm text-slate-500">Thẻ học, trò chơi và ôn tập ngắt quãng</div>
        </Link>
        <Link href="/kids/start" className="card transition hover:-translate-y-1">
          <div className="text-4xl">🧸</div>
          <div className="mt-2 text-lg font-bold">Khu bé</div>
          <div className="text-sm text-slate-500">Học và chơi cùng con (Kevin, Mai, Umi)</div>
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/learn/ipa" className="card transition hover:-translate-y-1">
          <div className="text-4xl">🔤</div>
          <div className="mt-2 text-lg font-bold">Phát âm (IPA)</div>
          <div className="text-sm text-slate-500">44 âm, cách đặt miệng, luyện nghe cặp từ dễ nhầm</div>
        </Link>
        <Link href="/learn/stats" className="card transition hover:-translate-y-1">
          <div className="text-4xl">📊</div>
          <div className="mt-2 text-lg font-bold">Thống kê</div>
          <div className="text-sm text-slate-500">Từ đã thuộc, từ hay sai, lịch sử làm bài</div>
        </Link>
      </div>
      <p className="text-sm text-slate-500">Sắp có: ngữ pháp, đọc hiểu, bài kiểm tra.</p>
    </div>
  );
}
