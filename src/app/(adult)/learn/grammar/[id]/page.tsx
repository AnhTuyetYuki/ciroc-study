import Link from "next/link";
import { notFound } from "next/navigation";
import { titleSub } from "@/components/lesson-list";
import { PageHead } from "@/components/page-head";
import { SpeakButton } from "@/components/speak-button";
import { exercisesOf, parseExamples } from "@/content/lesson-parse";
import { showJa, showVi } from "@/content/vocab";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { getGrammar, listReadings } from "@/lib/lessons";
import { getLevel } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function GrammarLessonPage({ params }: PageProps<"/learn/grammar/[id]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const l = getGrammar((await params).id);
  if (!l) notFound();
  const e = user.explain;
  const tr = await getT();
  const level = getLevel(l.levelId);
  const examples = parseExamples(l.examples);
  const count = exercisesOf(l.exercises).length;
  const score = bestScores(user.id, "grammar").get(`grammar:${l.id}`);
  const readings = listReadings().filter((r) => r.grammarIds.split(",").map((x) => x.trim()).includes(l.id));
  const explain = [showVi(e) && l.explainVi ? { lang: "vi", t: l.explainVi } : null, showJa(e) && l.explainJa ? { lang: "ja", t: l.explainJa } : null].filter(
    (x): x is { lang: string; t: string } => !!x,
  );
  const mistakes = [
    showVi(e) && l.mistakesVi ? { lang: "vi", who: `🇻🇳 ${tr("Người Việt hay sai", "ベトナム人によくある間違い", "Common mistakes for Vietnamese speakers")}`, t: l.mistakesVi } : null,
    showJa(e) && l.mistakesJa ? { lang: "ja", who: `🇯🇵 ${tr("Người Nhật hay sai", "日本人によくある間違い", "Common mistakes for Japanese speakers")}`, t: l.mistakesJa } : null,
  ].filter((x): x is { lang: string; who: string; t: string } => !!x);
  return (
    <div>
      <PageHead
        back={{ href: "/learn/grammar", label: level?.code ?? tr("Ngữ pháp", "文法", "Grammar") }}
        title={`📘 ${l.title.en}`}
        sub={titleSub(l.title, e)}
        actions={
          count > 0 && (
            <Link href={`/learn/grammar/${l.id}/practice`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              ✏️ {tr("Làm bài tập", "練習問題", "Practice")} ({count}){score && <span className="ml-1 text-sm opacity-90">· {tr("cao nhất", "最高", "best")} {score.best}/{score.total}</span>}
            </Link>
          )
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {l.structure && (
            <section className="card space-y-2 bg-sky-50">
              <h2 className="text-lg font-bold">🧩 {tr("Cấu trúc", "文型", "Pattern")}</h2>
              <div className="space-y-1 font-mono text-[0.95rem] whitespace-pre-line text-sky-900">{l.structure}</div>
            </section>
          )}
          {explain.length > 0 && (
            <section className="card space-y-2">
              <h2 className="text-lg font-bold">💡 {tr("Giải thích", "説明", "Explanation")}</h2>
              {explain.map((x, i) => (
                <p key={x.lang} lang={x.lang} className={`whitespace-pre-line ${i ? "text-slate-600" : ""}`}>
                  {x.t}
                </p>
              ))}
            </section>
          )}
          {mistakes.length > 0 && (
            <section className="card space-y-3">
              <h2 className="text-lg font-bold">⚠️ {tr("Lỗi hay gặp", "よくある間違い", "Common mistakes")}</h2>
              {mistakes.map((m) => (
                <div key={m.lang}>
                  <div className="text-sm font-bold text-slate-500">{m.who}</div>
                  <p lang={m.lang} className="whitespace-pre-line">
                    {m.t}
                  </p>
                </div>
              ))}
            </section>
          )}
        </div>
        <div className="space-y-4">
          {examples.length > 0 && (
            <section className="card space-y-2">
              <h2 className="text-lg font-bold">🔊 {tr("Câu ví dụ", "例文", "Examples")}</h2>
              <ul className="divide-y divide-slate-100">
                {examples.map((x) => (
                  <li key={x.en} className="flex items-start gap-3 py-2">
                    <SpeakButton text={x.en} rate={0.8} className="px-2.5 py-1 text-base" />
                    <div className="min-w-0">
                      <div className="font-bold">{x.en}</div>
                      {showVi(e) && x.vi && (
                        <div lang="vi" className="text-sm text-slate-600">
                          {x.vi}
                        </div>
                      )}
                      {showJa(e) && x.ja && (
                        <div lang="ja" className="text-sm text-slate-500">
                          {x.ja}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {readings.length > 0 && (
            <section className="card space-y-2">
              <h2 className="text-lg font-bold">📰 {tr("Đọc thêm", "関連する読み物", "Further reading")}</h2>
              <ul className="space-y-1">
                {readings.map((r) => (
                  <li key={r.id}>
                    <Link href={`/learn/read/${r.id}`} className="font-bold text-sky-700 hover:underline">
                      {r.emoji} {r.title.en}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {count > 0 && (
            <Link href={`/learn/grammar/${l.id}/practice`} className="btn w-full bg-violet-400 text-white hover:bg-violet-500">
              ✏️ {tr("Làm bài tập", "練習問題", "Practice")} ({count} {tr("câu", "問", "questions")})
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
