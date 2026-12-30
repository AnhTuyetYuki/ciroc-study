import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { testStats } from "@/lib/data";
import { listDialogues, listGrammar, listReadings } from "@/lib/lessons";
import { TEST_LENGTHS } from "@/lib/test-builder";
import { listLevels } from "@/lib/vocab";
import { makeT, type UiLang } from "@/lib/i18n";
import { getUi } from "@/lib/i18n-server";

const FMT_LOCALE: Record<UiLang, string> = { vi: "vi-VN", ja: "ja-JP", en: "en-GB" };

export default async function TestHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const ui = await getUi();
  const t = makeT(ui);
  const fmt = new Intl.DateTimeFormat(FMT_LOCALE[ui], { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit" });
  const stats = testStats(user.id);
  const grammar = listGrammar();
  const readings = listReadings();
  const dialogues = listDialogues();
  const levels = listLevels().filter((l) => l.topics.some((tp) => tp.words.length));
  const minutes: Record<number, string> = { 10: "~5", 20: "~10", 30: "~15" };
  return (
    <div>
      <PageHead
        title={`📝 ${t("Kiểm tra tổng hợp", "総合テスト", "Mixed test")}`}
        sub={t(
          "Trộn từ vựng, phát âm, ngữ pháp, đọc hiểu và nghe. Bỏ ngang thì không lưu điểm, làm lại thoải mái.",
          "単語・発音・文法・読解・リスニングをまぜたテストです。途中でやめると点数は保存されません。何度でもどうぞ。",
          "Vocabulary, pronunciation, grammar, reading and listening mixed together. Quit halfway and nothing is saved, so try as often as you like.",
        )}
      />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3">
        {levels.map((l) => {
          const s = stats.get(l.id);
          const words = l.topics.reduce((n, tp) => n + tp.words.length, 0);
          const counts = [
            `📖 ${words}`,
            `📘 ${grammar.filter((g) => g.levelId === l.id).length}`,
            `📰 ${readings.filter((r) => r.levelId === l.id).length}`,
            `🎧 ${dialogues.filter((d) => d.levelId === l.id).length}`,
          ];
          return (
            <section key={l.id} className="card space-y-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-2xl font-extrabold">{l.code}</h2>
                <span className="text-sm text-slate-500">{user.explain === "ja" ? l.name.ja : l.name.vi}</span>
              </div>
              <p className="text-xs text-slate-500">{counts.join(" · ")}</p>
              <p className="text-sm">
                {s ? (
                  <>
                    🏆 {t("Cao nhất", "最高", "Best")} <b>{Math.round(s.best * 100)}%</b> · {t("Lần gần nhất", "前回", "Last")} {Math.round(s.lastRatio * 100)}% ({fmt.format(s.last)}) · {s.times}{" "}
                    {t("lần", "回", s.times === 1 ? "time" : "times")}
                  </>
                ) : (
                  <span className="text-slate-500">{t("Chưa làm lần nào", "まだ受けていません", "Not taken yet")}</span>
                )}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {TEST_LENGTHS.map((n) => (
                  <a key={n} href={`/learn/test/${l.id}?n=${n}`} className="btn flex-col gap-0 bg-amber-400 px-2 py-2 text-white hover:bg-amber-500">
                    <span className="text-lg leading-tight">
                      {n} {t("câu", "問", "Qs")}
                    </span>
                    <span className="text-xs font-normal opacity-90">
                      {minutes[n]} {t("phút", "分", "min")}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
