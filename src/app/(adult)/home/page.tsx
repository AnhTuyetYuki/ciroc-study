import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getStats } from "@/lib/data";
import { getT } from "@/lib/i18n-server";
import { currentLevel, missionOn } from "@/lib/mission";

export default async function Home() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const s = getStats(user.id);
  const level = currentLevel(user);
  const done = missionOn(user.id);
  const cards = [
    { href: "/learn", icon: "📖", title: t("Từ vựng", "単語", "Vocabulary"), sub: t("Thẻ học, trò chơi và ôn tập ngắt quãng", "単語カード、クイズ、間隔をあけた復習", "Flashcards, quizzes and spaced review") },
    { href: "/kids/start", icon: "🧸", title: t("Khu bé", "キッズ", "Kids"), sub: t("Học và chơi cùng con (Kevin, Lily, Mai, Umi)", "子どもと一緒に学んで遊ぼう（Kevin、Lily、Mai、Umi）", "Learn and play with your child (Kevin, Lily, Mai, Umi)") },
    { href: "/learn/ipa", icon: "🔤", title: t("Phát âm (IPA)", "発音（IPA）", "Pronunciation (IPA)"), sub: t("Các âm, cách đặt miệng, luyện nghe cặp từ dễ nhầm", "英語の音、口の形、間違えやすい単語ペアの聞き分け", "Sounds, mouth positions and minimal-pair listening") },
    { href: "/learn/grammar", icon: "📘", title: t("Ngữ pháp", "文法", "Grammar"), sub: t("Cấu trúc, giải thích Việt/Nhật, câu ví dụ có đọc mẫu, bài tập", "文型、ベトナム語・日本語の説明、音声付き例文、練習問題", "Patterns, Vietnamese/Japanese notes, spoken examples, exercises") },
    { href: "/learn/read", icon: "📰", title: t("Đọc hiểu", "読解", "Reading"), sub: t("Nghe đọc mẫu, chữ sáng theo giọng, chạm từ xem nghĩa, câu hỏi", "音声に合わせて文字が光る、単語をタップで意味表示、問題", "Read-along audio, tap words for meanings, questions") },
    { href: "/learn/listen", icon: "🎧", title: t("Nghe hội thoại", "リスニング", "Listening"), sub: t("Hội thoại 2 giọng nam/nữ theo cấp độ, câu hỏi nghe hiểu", "男女2人の会話をレベル別に、聞き取り問題つき", "Two-voice dialogues by level, with listening questions") },
    { href: "/learn/test", icon: "📝", title: t("Kiểm tra tổng hợp", "総合テスト", "Mixed test"), sub: t("10/20/30 câu trộn 5 phần, xem điểm theo từng phần", "5分野をまぜた10/20/30問、分野別の結果", "10/20/30 questions across 5 skills, scores by section") },
    { href: "/learn/stats", icon: "📊", title: t("Thống kê", "記録", "Progress"), sub: t("Từ đã thuộc, từ hay sai, lịch sử làm bài", "覚えた単語、よく間違える単語、学習履歴", "Words learnt, tricky words, history") },
    { href: "/family", icon: "🏆", title: t("Tiến độ cả nhà", "家族の記録", "Family progress"), sub: t("Lịch 7 ngày và thành tích của từng người", "7日間のカレンダーと一人ひとりの成果", "7-day calendar and everyone's progress") },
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

      {level && (
        <Link
          href="/learn/today"
          className={`card flex flex-wrap items-center gap-x-4 gap-y-2 ring-2 transition hover:-translate-y-0.5 ${done ? "bg-emerald-50 ring-emerald-200" : "bg-amber-50 ring-amber-300"}`}
        >
          <span className="text-5xl">{done ? "✅" : "⏱️"}</span>
          <div className="min-w-0 flex-1">
            <div className="text-xl font-extrabold">
              {t("Nhiệm vụ hôm nay", "今日のミッション", "Today's mission")} <span className="rounded-lg bg-white px-2 py-0.5 text-base ring-1 ring-slate-200">{level.code}</span>
            </div>
            <div className="text-sm text-slate-600">
              {done
                ? t(`Đã xong hôm nay (${done.correct}/${done.total} câu đúng). Làm thêm lần nữa nhé?`, `今日は達成済み（${done.total}問中${done.correct}問正解）。もう一回やってみる？`, `Done today (${done.correct}/${done.total} correct). Go again?`)
                : t("5 từ (ôn từ đến hạn trước) · 1 phiên âm · 1 câu ngữ pháp · 1 câu nghe · khoảng 5 phút", "単語5つ（復習が先）・発音1・文法1・リスニング1・約5分", "5 words (due reviews first) · 1 phonetics · 1 grammar · 1 listening · about 5 minutes")}
            </div>
            <div className="text-xs text-slate-500">{t("Đổi cấp độ trong ⚙️ Cài đặt.", "レベルは ⚙️ 設定で変えられます。", "Change your level in ⚙️ Settings.")}</div>
          </div>
          <span className={`btn px-5 text-white ${done ? "bg-emerald-500" : "bg-amber-400"}`}>{done ? `🔁 ${t("Làm lại", "もう一回", "Again")}` : `▶️ ${t("Bắt đầu", "スタート", "Start")}`}</span>
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card transition hover:-translate-y-1">
            <div className="text-4xl">{c.icon}</div>
            <div className="mt-2 text-lg font-bold">{c.title}</div>
            <div className="text-sm text-slate-500">{c.sub}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
