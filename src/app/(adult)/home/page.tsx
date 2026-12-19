import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";
import { getT } from "@/lib/i18n-server";

export default async function Home() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const s = getStats(user.id);
  const cards = [
    { href: "/learn", icon: "📖", title: t("Từ vựng", "単語", "Vocabulary"), sub: t("Thẻ học, trò chơi và ôn tập ngắt quãng", "単語カード、クイズ、間隔をあけた復習", "Flashcards, quizzes and spaced review") },
    { href: "/kids/start", icon: "🧸", title: t("Khu bé", "キッズ", "Kids"), sub: t("Học và chơi cùng con (Kevin, Lily, Mai, Umi)", "子どもと一緒に学んで遊ぼう（Kevin、Lily、Mai、Umi）", "Learn and play with your child (Kevin, Lily, Mai, Umi)") },
    { href: "/learn/ipa", icon: "🔤", title: t("Phát âm (IPA)", "発音（IPA）", "Pronunciation (IPA)"), sub: t("Các âm, cách đặt miệng, luyện nghe cặp từ dễ nhầm", "英語の音、口の形、間違えやすい単語ペアの聞き分け", "Sounds, mouth positions and minimal-pair listening") },
    { href: "/learn/grammar", icon: "📘", title: t("Ngữ pháp", "文法", "Grammar"), sub: t("Cấu trúc, giải thích Việt/Nhật, câu ví dụ có đọc mẫu, bài tập", "文型、ベトナム語・日本語の説明、音声付き例文、練習問題", "Patterns, Vietnamese/Japanese notes, spoken examples, exercises") },
    { href: "/learn/read", icon: "📰", title: t("Đọc hiểu", "読解", "Reading"), sub: t("Nghe đọc mẫu, chữ sáng theo giọng, chạm từ xem nghĩa, câu hỏi", "音声に合わせて文字が光る、単語をタップで意味表示、問題", "Read-along audio, tap words for meanings, questions") },
    { href: "/learn/stats", icon: "📊", title: t("Thống kê", "記録", "Progress"), sub: t("Từ đã thuộc, từ hay sai, lịch sử làm bài", "覚えた単語、よく間違える単語、学習履歴", "Words learnt, tricky words, history") },
  ];
  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-5xl">{user.avatar}</span>
        <div>
          <h1 className="text-2xl font-extrabold">Hi, {user.name}!</h1>
          <p className="text-sm text-slate-500">{t(`Hôm nay đã trả lời ${s.today} câu`, `今日の回答数：${s.today}問`, `Answered today: ${s.today}`)}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <div className="card px-4 py-2 text-center">
            <div className="text-xl font-extrabold text-orange-500">🔥 {s.streak}</div>
            <div className="text-xs text-slate-500">{t("ngày liên tục", "日連続", "day streak")}</div>
          </div>
          <div className="card px-4 py-2 text-center">
            <div className="text-xl font-extrabold text-amber-500">⭐ {s.totalMastered}</div>
            <div className="text-xs text-slate-500">{t("từ đã thuộc", "覚えた単語", "words learnt")}</div>
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card transition hover:-translate-y-1">
            <div className="text-4xl">{c.icon}</div>
            <div className="mt-2 text-lg font-bold">{c.title}</div>
            <div className="text-sm text-slate-500">{c.sub}</div>
          </Link>
        ))}
      </div>
      <p className="text-sm text-slate-500">{t("Sắp có: bài kiểm tra tổng hợp, nhiệm vụ mỗi ngày.", "近日公開：総合テスト、毎日のミッション。", "Coming soon: review tests and daily missions.")}</p>
    </div>
  );
}
