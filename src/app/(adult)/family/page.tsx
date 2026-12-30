import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { adultSummary, kidSummary, lastDays, type AdultSummary, type KidSummary } from "@/lib/family";
import { makeT, type UiLang } from "@/lib/i18n";
import { getUi } from "@/lib/i18n-server";
import { listUsers, type User } from "@/lib/users";
import { listLevels } from "@/lib/vocab";
import { familyBasket } from "@/lib/kids-data";

const FMT_LOCALE: Record<UiLang, string> = { vi: "vi-VN", ja: "ja-JP", en: "en-GB" };

type Row = { user: User } & ({ kind: "adult"; s: AdultSummary } | { kind: "kid"; s: KidSummary });

export default async function FamilyPage() {
  const { user: me } = await requireUser(["admin", "learner"]);
  const ui = await getUi();
  const t = makeT(ui);
  const days = lastDays(7);
  const today = days[days.length - 1];
  const wd = new Intl.DateTimeFormat(FMT_LOCALE[ui], { timeZone: "Asia/Tokyo", weekday: "short" });
  const dm = new Intl.DateTimeFormat(FMT_LOCALE[ui], { timeZone: "Asia/Tokyo", day: "numeric", month: "numeric" });
  const dateOf = (d: string) => new Date(`${d}T12:00:00+09:00`);
  const codeOf = new Map(listLevels({ includeHidden: true }).map((l) => [l.id, l.code]));
  const rows: Row[] = listUsers().map((u) => (u.role === "kid" ? { user: u, kind: "kid", s: kidSummary(u.id, days) } : { user: u, kind: "adult", s: adultSummary(u.id, days) }));
  const basket = familyBasket();
  const mins = (n: number) => t(`${n} phút`, `${n}分`, `${n} min`);

  return (
    <div>
      <PageHead
        title={`🏆 ${t("Tiến độ cả nhà", "家族の記録", "Family progress")}`}
        sub={t("Cùng nhau cố gắng mỗi ngày một chút!", "毎日少しずつ、みんなでがんばろう！", "A little every day, together!")}
      />
      <div className="space-y-4">
        <section className="card flex flex-wrap items-center gap-x-4 gap-y-1 bg-orange-50 ring-2 ring-orange-200">
          <span className="text-4xl">🧺</span>
          <div className="min-w-0 flex-1">
            <div className="text-xl font-extrabold">
              {t("Giỏ chung của cả nhà", "家族みんなのかご", "Family basket")}: {basket}
            </div>
            <div className="text-sm text-slate-600">
              {t(
                "Mỗi hình tìm được trong trò 👨‍👩‍👧 Học cùng con (ở khu bé, trong từng danh mục) được bỏ vào giỏ này.",
                "キッズの各カテゴリーにある 👨‍👩‍👧「親子であそぼう」で見つけた絵が、このかごに入ります。",
                "Every picture found in 👨‍👩‍👧 Play together (in each kids' category) goes into this basket.",
              )}
            </div>
          </div>
        </section>
        <section className="card overflow-x-auto">
          <h2 className="mb-2 text-lg font-bold">📅 {t("7 ngày gần nhất", "最近の7日間", "Last 7 days")}</h2>
          <table className="w-full min-w-[36rem] text-center text-sm">
            <thead>
              <tr className="text-slate-500">
                <th className="w-40 py-1 text-left font-normal" />
                {days.map((d) => (
                  <th key={d} className={`px-1 py-1 font-normal ${d === today ? "font-bold text-amber-600" : ""}`}>
                    <div>{d === today ? t("Hôm nay", "今日", "Today") : wd.format(dateOf(d))}</div>
                    <div className="text-xs">{dm.format(dateOf(d))}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.user.id}>
                  <td className="py-2 text-left font-bold whitespace-nowrap">
                    <span className="mr-1 text-xl">{r.user.avatar}</span>
                    {r.user.name}
                  </td>
                  {days.map((d) => {
                    if (r.kind === "adult") {
                      const v = r.s.days[d];
                      return (
                        <td key={d} className="text-xl" title={v === "mission" ? t("Đã làm nhiệm vụ", "ミッション達成", "Mission done") : v ? t("Có học", "学習した", "Studied") : ""}>
                          {v === "mission" ? "⭐" : v ? "✅" : <span className="text-slate-300">·</span>}
                        </td>
                      );
                    }
                    const v = r.s.days[d];
                    const on = v.minutes > 0 || v.stickers > 0;
                    return (
                      <td key={d} title={on ? `${mins(v.minutes)} · 🌟 ${v.stickers}` : ""}>
                        {on ? (
                          <>
                            <div className="text-xl">✅</div>
                            {v.minutes > 0 && <div className="text-xs text-slate-500">{mins(v.minutes)}</div>}
                          </>
                        ) : (
                          <span className="text-xl text-slate-300">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-slate-500">
            ⭐ {t("làm nhiệm vụ 5 phút", "5分ミッション達成", "did the 5-minute mission")} · ✅ {t("có học hoặc có chơi", "学習した・遊んだ", "studied or played")}
          </p>
        </section>

        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => (
            <section key={r.user.id} className="card space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-4xl">{r.user.avatar}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-xl font-extrabold">{r.user.name}</h2>
                  {r.kind === "adult" && (
                    <p className="text-sm text-slate-500">
                      {r.s.days[today] === "mission" ? `⭐ ${t("Hôm nay đã làm nhiệm vụ", "今日のミッション達成", "Mission done today")}` : t("Hôm nay chưa làm nhiệm vụ", "今日のミッションはまだ", "No mission yet today")}
                    </p>
                  )}
                </div>
                {r.kind === "adult" && (me.role === "admin" || r.user.id === me.id) && (
                  <Link href={r.user.id === me.id ? "/learn/stats" : `/learn/stats?u=${r.user.id}`} className="shrink-0 rounded-xl px-3 py-1.5 text-sm font-bold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
                    📊 {t("Chi tiết", "詳細", "Details")}
                  </Link>
                )}
              </div>
              {r.kind === "adult" ? (
                <>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      ["🔥", r.s.streak, t("ngày liên tục", "日連続", "day streak")],
                      ["⭐", r.s.mastered, t("từ đã thuộc", "覚えた単語", "words learnt")],
                      ["✍️", r.s.today, t("câu hôm nay", "今日の回答", "answers today")],
                    ].map(([icon, v, label]) => (
                      <div key={String(label)} className="rounded-2xl bg-slate-50 py-2">
                        <div className="text-lg font-extrabold">
                          {icon} {v}
                        </div>
                        <div className="text-xs text-slate-500">{label}</div>
                      </div>
                    ))}
                  </div>
                  <ul className="space-y-1 text-sm">
                    {(
                      [
                        ["📘", t("Bài ngữ pháp đã làm", "やった文法レッスン", "Grammar lessons done"), r.s.lessons.grammar],
                        ["📰", t("Bài đọc đã làm", "やった読解", "Reading passages done"), r.s.lessons.reading],
                        ["🎧", t("Hội thoại đã nghe", "やったリスニング", "Dialogues done"), r.s.lessons.listening],
                      ] as const
                    ).map(([icon, label, [n, total]]) => (
                      <li key={label} className="flex items-center gap-2">
                        <span className="w-44 shrink-0">
                          {icon} {label}
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full bg-sky-400" style={{ width: total ? `${(n / total) * 100}%` : 0 }} />
                        </div>
                        <b className="w-14 shrink-0 text-right">
                          {n}/{total}
                        </b>
                      </li>
                    ))}
                  </ul>
                  <div className="text-sm">
                    <span className="text-slate-500">📝 {t("Kiểm tra cao nhất", "テストの最高点", "Best test scores")}: </span>
                    {r.s.tests.length ? (
                      r.s.tests
                        .sort((a, b) => (codeOf.get(a.levelId) ?? "").localeCompare(codeOf.get(b.levelId) ?? ""))
                        .map((x) => (
                          <span key={x.levelId} className="mr-1 inline-block rounded-lg bg-amber-50 px-2 py-0.5 font-bold ring-1 ring-amber-200">
                            {codeOf.get(x.levelId) ?? x.levelId} {Math.round(x.best * 100)}%
                          </span>
                        ))
                    ) : (
                      <span className="text-slate-400">{t("chưa làm", "まだ", "none yet")}</span>
                    )}
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    ["🌟", `${r.s.stickers}/${r.s.totalObjects}`, t("nhãn dán", "シール", "stickers")],
                    ["📚", `${r.s.categories}/${r.s.totalCategories}`, t("danh mục đã chơi", "遊んだカテゴリー", "categories played")],
                    ["⏰", mins(r.s.weekMinutes), t("chơi trong 7 ngày", "7日間のプレイ", "played in 7 days")],
                  ].map(([icon, v, label]) => (
                    <div key={String(label)} className="rounded-2xl bg-orange-50 py-2">
                      <div className="text-lg font-extrabold">
                        {icon} {v}
                      </div>
                      <div className="text-xs text-slate-500">{label}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          {t(
            "Thời gian chơi của bé được tính khi bé dùng tài khoản của bé (kể cả khi bố mẹ mở chế độ bé), mỗi phút màn hình đang mở là 1 phút.",
            "子どもの遊んだ時間は、子どものアカウント（保護者が開いたキッズモードも含む）で画面を開いている1分ごとに数えます。",
            "Play time counts each minute the kids' area is open on the child's account (including kid mode opened by a parent).",
          )}
        </p>
      </div>
    </div>
  );
}
