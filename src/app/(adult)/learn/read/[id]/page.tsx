import Link from "next/link";
import { notFound } from "next/navigation";
import { titleSub } from "@/components/lesson-list";
import { Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { Reader, type DictEntry } from "@/components/reader";
import { exercisesOf, lookupKeys, paragraphs, parseGlossary, splitSentences, tokenize } from "@/content/lesson-parse";
import { showJa, showVi } from "@/content/vocab";
import { requireUser } from "@/lib/auth";
import { bestScores } from "@/lib/data";
import { getGrammar, getReading } from "@/lib/lessons";
import { allWords, getLevel } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function ReadingPage({ params }: PageProps<"/learn/read/[id]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const r = getReading((await params).id);
  if (!r) notFound();
  const e = user.explain;
  const tr = await getT();
  const level = getLevel(r.levelId);
  const paras = paragraphs(r.body);
  const vi = paragraphs(r.translationVi);
  const ja = paragraphs(r.translationJa);
  const same = (t: string[]) => t.length === paras.length;
  const readerParas = paras.map((p, i) => ({
    sentences: splitSentences(p),
    vi: same(vi) ? vi[i] : i === paras.length - 1 ? vi.join("\n\n") : undefined,
    ja: same(ja) ? ja[i] : i === paras.length - 1 ? ja.join("\n\n") : undefined,
  }));

  // Từ điển cho riêng các từ có trong bài (từ vựng của trang, chỉ từ đơn)
  const index = new Map<string, DictEntry>();
  for (const { word: w } of allWords()) {
    const e: DictEntry = { id: w.id, en: w.en, ipa: w.ipa ?? "", enUk: w.enUk ?? "", ipaUk: w.ipaUk ?? "", vi: w.vi, ja: w.ja };
    for (const k of [w.en.toLowerCase(), (w.enUk ?? "").toLowerCase()]) if (k && !/\s/.test(k) && !index.has(k)) index.set(k, e);
  }
  const dict: Record<string, DictEntry> = {};
  for (const p of readerParas)
    for (const s of p.sentences)
      for (const t of tokenize(s))
        if (t.word)
          for (const k of lookupKeys(t.text)) {
            const d = index.get(k);
            if (d) {
              dict[k] = d;
              break;
            }
          }

  const glossary = parseGlossary(r.glossary);
  const questions = exercisesOf(r.questions).length;
  const score = bestScores(user.id, "reading").get(`reading:${r.id}`);
  const grammar = r.grammarIds
    .split(",")
    .map((x) => getGrammar(x.trim()))
    .filter((x) => !!x);
  const note = (showVi(e) && r.noteVi) || (showJa(e) && r.noteJa);
  const quiz = questions > 0 && (
    <Link href={`/learn/read/${r.id}/quiz`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
      ❓ {tr("Câu hỏi", "問題", "Questions")} ({questions}){score && <span className="ml-1 text-sm opacity-90">· {tr("cao nhất", "最高", "best")} {score.best}/{score.total}</span>}
    </Link>
  );
  return (
    <div>
      <PageHead back={{ href: "/learn/read", label: level?.code ?? tr("Đọc hiểu", "読解", "Reading") }} title={`${r.emoji || "📰"} ${r.title.en}`} sub={titleSub(r.title, e)} actions={quiz} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="card">
          <Reader paragraphs={readerParas} dict={dict} glossary={glossary} explain={e} />
        </div>
        <div className="space-y-4">
          {glossary.length > 0 && (
            <section className="card space-y-2">
              <h2 className="text-lg font-bold">📒 {tr("Từ mới", "新しい単語", "New words")}</h2>
              <ul className="space-y-1 text-sm">
                {glossary.map((g) => (
                  <li key={g.term}>
                    <b>{g.term}</b> <Meaning vi={g.vi} ja={g.ja} explain={e} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(note || grammar.length > 0) && (
            <section className="card space-y-2">
              <h2 className="text-lg font-bold">📘 {tr("Ghi chú ngữ pháp", "文法メモ", "Grammar notes")}</h2>
              {showVi(e) && r.noteVi && (
                <p lang="vi" className="whitespace-pre-line">
                  {r.noteVi}
                </p>
              )}
              {showJa(e) && r.noteJa && (
                <p lang="ja" className="whitespace-pre-line text-slate-600">
                  {r.noteJa}
                </p>
              )}
              {grammar.map((g) => (
                <Link key={g.id} href={`/learn/grammar/${g.id}`} className="block font-bold text-sky-700 hover:underline">
                  → {g.title.en}
                </Link>
              ))}
            </section>
          )}
          {quiz && <div className="[&>a]:w-full">{quiz}</div>}
        </div>
      </div>
    </div>
  );
}
