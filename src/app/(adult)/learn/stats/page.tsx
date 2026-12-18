import { SpeakWord, WordIpa, WordText } from "@/components/accent";
import { Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { getStats, hardWords, quizHistory, type QuizKind } from "@/lib/data";
import { getGrammar, getReading } from "@/lib/lessons";
import { getIpa, getTopic } from "@/lib/vocab";

const KIND: Record<QuizKind, string> = { quiz: "🎯 Trắc nghiệm", review: "🔁 Ôn tập", cards: "🃏 Thẻ học", pairs: "👂 Cặp từ", grammar: "📘 Ngữ pháp", reading: "📰 Đọc hiểu" };

function scopeName(scope: string): string {
  if (scope === "review") return "Mọi chủ đề";
  if (scope === "pairs") return "Tất cả cặp từ";
  if (scope.startsWith("grammar:")) return getGrammar(scope.slice(8), { includeHidden: true })?.title.en ?? scope;
  if (scope.startsWith("reading:")) return getReading(scope.slice(8), { includeHidden: true })?.title.en ?? scope;
  if (scope.startsWith("ipa:")) {
    const s = getIpa(scope.slice(4));
    return s ? `/${s.symbol}/` : scope;
  }
  const t = getTopic(scope, { includeHidden: true });
  return t ? `${t.level.code} · ${t.topic.title.en}` : scope;
}

const fmt = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default async function StatsPage() {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getStats(user.id);
  const hard = hardWords(user.id);
  const history = quizHistory(user.id);
  return (
    <div>
      <PageHead title="📊 Thống kê" />
      <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["🔥", s.streak, "ngày liên tục"],
          ["⭐", s.totalMastered, "từ đã thuộc"],
          ["🎯", s.accuracy === null ? "–" : `${Math.round(s.accuracy * 100)}%`, "trả lời đúng"],
          ["✍️", s.answers, "câu đã trả lời"],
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
        <h2 className="text-lg font-bold">Theo cấp độ</h2>
        {s.levels
          .filter((l) => l.total > 0)
          .map((l) => (
            <div key={l.level.id}>
              <div className="flex justify-between text-sm">
                <b>{l.level.code}</b>
                <span className="text-slate-500">
                  ⭐ {l.mastered} thuộc · {l.seen} đã học · {l.total} từ
                </span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-sky-200" style={{ width: `${(l.seen / l.total) * 100}%` }}>
                  <div className="h-full bg-emerald-400" style={{ width: l.seen ? `${(l.mastered / l.seen) * 100}%` : 0 }} />
                </div>
              </div>
            </div>
          ))}
        <p className="text-xs text-slate-500">Xanh lá: đã thuộc (4 ⭐). Xanh nhạt: đã học nhưng chưa thuộc.</p>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">😵 Từ hay sai</h2>
        {hard.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có.</p>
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
        <h2 className="text-lg font-bold">🕘 Lịch sử làm bài</h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có.</p>
        ) : (
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              {history.map((h, i) => (
                <tr key={i}>
                  <td className="py-1.5 whitespace-nowrap text-slate-500">{fmt.format(h.at)}</td>
                  <td className="px-2">{KIND[h.kind] ?? h.kind}</td>
                  <td className="text-slate-600">{scopeName(h.scope)}</td>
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
