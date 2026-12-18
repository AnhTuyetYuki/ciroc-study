import Link from "next/link";
import { notFound } from "next/navigation";
import { primaryOf, symbolFor, varietiesOf } from "@/content/accent";
import { IPA_KIND_LABEL, showJa, showVi } from "@/content/vocab";
import { Flag, SpeakWord, WordIpa } from "@/components/accent";
import { Ipa, Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { SpeakButton } from "@/components/speak-button";
import { requireUser } from "@/lib/auth";
import { getIpa, pairsForSound } from "@/lib/vocab";

export default async function IpaSoundPage({ params }: PageProps<"/learn/ipa/[id]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getIpa((await params).id);
  if (!s) notFound();
  const e = user.explain;
  const vs = varietiesOf(user.accent);
  const primary = primaryOf(user.accent);
  const otherSym = vs.length > 1 && symbolFor(s, "us") !== symbolFor(s, "uk") ? s.symbol : "";
  const pairs = pairsForSound(s.symbol);
  const howto = (showVi(e) && s.howtoVi) || (showJa(e) && s.howtoJa);
  return (
    <div>
      <PageHead
        back={{ href: "/learn/ipa", label: "IPA" }}
        title={
          <span className="font-mono text-sky-700">
            /{symbolFor(s, primary)}/
            {otherSym && (
              <span className="ml-3 text-lg text-slate-400">
                <Flag v="us" className="h-4 w-4" /> /{otherSym}/
              </span>
            )}
          </span>
        }
        sub={
          <>
            <Meaning vi={IPA_KIND_LABEL[s.kind].vi} ja={IPA_KIND_LABEL[s.kind].ja} explain={e} />
            {s.accent && <span className="ml-2">· <Flag v={s.accent} className="h-3.5 w-3.5" /> {s.accent === "uk" ? "chỉ có ở Anh-Anh" : "chỉ có ở Anh-Mỹ"}</span>}
          </>
        }
        actions={
          pairs.length > 0 && (
            <Link href={`/learn/ipa/pairs?sound=${s.id}`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              👂 Luyện cặp từ
            </Link>
          )
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-4">

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">👄 Cách phát âm</h2>
        {howto ? (
          <div className="space-y-2 whitespace-pre-line">
            {showVi(e) && s.howtoVi && <p lang="vi">{s.howtoVi}</p>}
            {showJa(e) && s.howtoJa && <p lang="ja" className={showVi(e) && s.howtoVi ? "text-slate-600" : ""}>{s.howtoJa}</p>}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Chưa có hướng dẫn.</p>
        )}
      </section>

      {((showVi(e) && s.noteVi) || (showJa(e) && s.noteJa)) && (
        <section className="card space-y-3">
          <h2 className="text-lg font-bold">⚠️ Lỗi hay gặp</h2>
          {showVi(e) && s.noteVi && (
            <div className="whitespace-pre-line">
              <div className="text-sm font-bold text-slate-500">🇻🇳 Người Việt</div>
              <p lang="vi">{s.noteVi}</p>
            </div>
          )}
          {showJa(e) && s.noteJa && (
            <div className="whitespace-pre-line">
              <div className="text-sm font-bold text-slate-500">🇯🇵 日本人</div>
              <p lang="ja">{s.noteJa}</p>
            </div>
          )}
        </section>
      )}
      </div>

      <div className="space-y-4">
      <section className="card space-y-2">
        <h2 className="text-lg font-bold">🔊 Từ ví dụ</h2>
        <ul className="divide-y divide-slate-100">
          {s.examples.map((x) => (
            <li key={x.en} className="flex items-center gap-3 py-2">
              <span className="text-lg font-bold">{x.en}</span>
              <WordIpa w={x} />
              <span className="ml-auto">
                <SpeakWord w={x} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {pairs.length > 0 && (
        <section className="card space-y-2">
          <h2 className="text-lg font-bold">👂 Cặp từ dễ nhầm</h2>
          <ul className="divide-y divide-slate-100">
            {pairs.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 py-2">
                <SpeakButton text={p.a} label={`🔊 ${p.a}`} className="text-base" />
                <Ipa ipa={p.aIpa} className="text-sm" />
                <span className="text-slate-300">↔</span>
                <SpeakButton text={p.b} label={`🔊 ${p.b}`} className="text-base" />
                <Ipa ipa={p.bIpa} className="text-sm" />
                <span className="ml-auto font-mono text-xs text-slate-400">{p.sounds}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>
      </div>
    </div>
  );
}
