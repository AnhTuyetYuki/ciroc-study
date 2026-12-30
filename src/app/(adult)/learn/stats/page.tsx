import { SpeakWord, WordIpa, WordText } from "@/components/accent";
import { Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { getStats, hardWords, quizHistory, type QuizKind } from "@/lib/data";
import { getDialogue, getGrammar, getReading } from "@/lib/lessons";
import { getIpa, getLevel, getTopic } from "@/lib/vocab";
import { getUser } from "@/lib/users";
import { makeT, type T, type UiLang } from "@/lib/i18n";
import { getUi } from "@/lib/i18n-server";

function kindLabel(t: T): Record<QuizKind, string> {
  return {
    quiz: `🎯 ${t("Trắc nghiệm", "クイズ", "Quiz")}`,
    review: `🔁 ${t("Ôn tập", "復習", "Review")}`,
    cards: `🃏 ${t("Thẻ học", "単語カード", "Flashcards")}`,
    pairs: `👂 ${t("Cặp từ", "単語ペア", "Minimal pairs")}`,
    grammar: `📘 ${t("Ngữ pháp", "文法", "Grammar")}`,
    reading: `📰 ${t("Đọc hiểu", "読解", "Reading")}`,
    listening: `🎧 ${t("Nghe", "リスニング", "Listening")}`,
    test: `📝 ${t("Kiểm tra tổng hợp", "総合テスト", "Mixed test")}`,
    mission: `⏱️ ${t("Nhiệm vụ hôm nay", "今日のミッション", "Today's mission")}`,
  };
}

function scopeName(scope: string, t: T): string {
  if (scope === "review") return t("Mọi chủ đề", "すべてのトピック", "All topics");
  if (scope === "mission") return t("5 phút mỗi ngày", "毎日5分", "5 minutes a day");
  if (scope === "pairs") return t("Tất cả cặp từ", "すべての単語ペア", "All minimal pairs");
  if (scope.startsWith("grammar:")) return getGrammar(scope.slice(8), { includeHidden: true })?.title.en ?? scope;
  if (scope.startsWith("reading:")) return getReading(scope.slice(8), { includeHidden: true })?.title.en ?? scope;
  if (scope.startsWith("listen:")) return getDialogue(scope.slice(7), { includeHidden: true })?.title.en ?? scope;
  if (scope.startsWith("test:")) return getLevel(scope.slice(5), { includeHidden: true })?.code ?? scope;
  if (scope.startsWith("ipa:")) {
    const s = getIpa(scope.slice(4));
    return s ? `/${s.symbol}/` : scope;
  }
  const found = getTopic(scope, { includeHidden: true });
  return found ? `${found.level.code} · ${found.topic.title.en}` : scope;
}

const FMT_LOCALE: Record<UiLang, string> = { vi: "vi-VN", ja: "ja-JP", en: "en-GB" };
const fmtOpts: Intl.DateTimeFormatOptions = { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" };

export default async function StatsPage({ searchParams }: PageProps<"/learn/stats">) {
  const { user: me } = await requireUser(["admin", "learner"]);
  // Người quản lý xem được thống kê của người lớn khác (từ trang Tiến độ cả nhà)
  const other = me.role === "admin" ? getUser(Number((await searchParams).u)) : undefined;
  const user = other && other.role !== "kid" ? other : me;
  const ui = await getUi();
  const t = makeT(ui);
  const KIND = kindLabel(t);
  const fmt = new Intl.DateTimeFormat(FMT_LOCALE[ui], fmtOpts);
  const s = getStats(user.id);
  const hard = hardWords(user.id);
  const history = quizHistory(user.id);
  return (
    <div>
      <PageHead
        title={`📊 ${t("Thống kê", "記録", "Progress")}${user.id !== me.id ? ` · ${user.avatar} ${user.name}` : ""}`}
        back={user.id !== me.id ? { href: "/family", label: t("Cả nhà", "家族", "Family") } : undefined}
      />
      <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["🔥", s.streak, t("ngày liên tục", "日連続", "day streak")],
          ["⭐", s.totalMastered, t("từ đã thuộc", "覚えた単語", "words learnt")],
          ["🎯", s.accuracy === null ? "–" : `${Math.round(s.accuracy * 100)}%`, t("trả lời đúng", "正答率", "correct")],
          ["✍️", s.answers, t("câu đã trả lời", "回答数", "answers")],
        ].map(([icon, v, label]) => (
          <div key={label} className="card py-3 text-center">
            <div className="text-2xl font-extrabold">
              {icon} {v}
            </div>
            <div className="text-sm text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">{t("Theo cấp độ", "レベル別", "By level")}</h2>
        {s.levels
          .filter((l) => l.total > 0)
          .map((l) => (
            <div key={l.level.id}>
              <div className="flex justify-between text-sm">
                <b>{l.level.code}</b>
                <span className="text-slate-500">
                  ⭐ {l.mastered} {t("thuộc", "覚えた", "learnt")} · {l.seen} {t("đã học", "学習済み", "studied")} · {l.total} {t("từ", "語", "words")}
                </span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-sky-200" style={{ width: `${(l.seen / l.total) * 100}%` }}>
                  <div className="h-full bg-emerald-400" style={{ width: l.seen ? `${(l.mastered / l.seen) * 100}%` : 0 }} />
                </div>
              </div>
            </div>
          ))}
        <p className="text-xs text-slate-500">{t("Xanh lá: đã thuộc (4 ⭐). Xanh nhạt: đã học nhưng chưa thuộc.", "緑：覚えた（⭐4つ）。水色：学習済みだがまだ覚えていない。", "Green: learnt (4 ⭐). Light blue: studied but not learnt yet.")}</p>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">😵 {t("Từ hay sai", "よく間違える単語", "Tricky words")}</h2>
        {hard.length === 0 ? (
          <p className="text-sm text-slate-500">{t("Chưa có.", "まだありません。", "None yet.")}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {hard.map(({ word: w, correct, wrong }) => (
              <li key={w.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <WordText w={w} className="font-bold" /> <WordIpa w={w} className="text-sm" />
                  <Meaning vi={w.vi} ja={w.ja} explain={user.explain} className="block text-sm" />
                </div>
                <span className="shrink-0 text-sm">
                  <span className="text-rose-500">✗ {wrong}</span> <span className="text-emerald-600">✓ {correct}</span>
                </span>
                <SpeakWord w={w} compact />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">🕘 {t("Lịch sử làm bài", "学習履歴", "History")}</h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">{t("Chưa có.", "まだありません。", "None yet.")}</p>
        ) : (
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              {history.map((h, i) => (
                <tr key={i}>
                  <td className="py-1.5 whitespace-nowrap text-slate-500">{fmt.format(h.at)}</td>
                  <td className="px-2">{KIND[h.kind] ?? h.kind}</td>
                  <td className="text-slate-600">{scopeName(h.scope, t)}</td>
                  <td className={`text-right font-bold whitespace-nowrap ${h.correct / h.total >= 0.8 ? "text-emerald-600" : h.correct / h.total >= 0.5 ? "text-amber-600" : "text-rose-500"}`}>
                    {h.correct}/{h.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      </div>
      </div>
    </div>
  );
}
