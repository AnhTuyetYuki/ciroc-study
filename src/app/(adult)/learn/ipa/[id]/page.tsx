import Link from "next/link";
import { notFound } from "next/navigation";
import { primaryOf, symbolFor, varietiesOf } from "@/content/accent";
import { IPA_KIND_LABEL, showJa, showVi } from "@/content/vocab";
import { Flag, SpeakWord, WordIpa } from "@/components/accent";
import { Ipa } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { SpeakButton } from "@/components/speak-button";
import { requireUser } from "@/lib/auth";
import { getIpa, pairsForSound } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function IpaSoundPage({ params }: PageProps<"/learn/ipa/[id]">) {
  const { user } = await requireUser(["admin", "learner"]);
  const s = getIpa((await params).id);
  if (!s) notFound();
  const e = user.explain;
  const t = await getT();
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
            {t(IPA_KIND_LABEL[s.kind].vi, IPA_KIND_LABEL[s.kind].ja, IPA_KIND_LABEL[s.kind].en)}
            {s.accent && <span className="ml-2">· <Flag v={s.accent} className="h-3.5 w-3.5" /> {s.accent === "uk" ? t("chỉ có ở Anh-Anh", "イギリス英語のみ", "British English only") : t("chỉ có ở Anh-Mỹ", "アメリカ英語のみ", "American English only")}</span>}
          </>
        }
        actions={
          pairs.length > 0 && (
            <Link href={`/learn/ipa/pairs?sound=${s.id}`} className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              👂 {t("Luyện cặp từ", "ペアで練習", "Practise pairs")}
            </Link>
          )
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-4">

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">👄 {t("Cách phát âm", "発音のしかた", "How to say it")}</h2>
        {howto ? (
          <div className="space-y-2 whitespace-pre-line">
            {showVi(e) && s.howtoVi && <p lang="vi">{s.howtoVi}</p>}
            {showJa(e) && s.howtoJa && <p lang="ja" className={showVi(e) && s.howtoVi ? "text-slate-600" : ""}>{s.howtoJa}</p>}
          </div>
        ) : (
          <p className="text-sm text-slate-400">{t("Chưa có hướng dẫn.", "説明はまだありません。", "No guide yet.")}</p>
        )}
      </section>

      {((showVi(e) && s.noteVi) || (showJa(e) && s.noteJa)) && (
        <section className="card space-y-3">
          <h2 className="text-lg font-bold">⚠️ {t("Lỗi hay gặp", "よくある間違い", "Common mistakes")}</h2>
          {showVi(e) && s.noteVi && (
            <div className="whitespace-pre-line">
              <div className="text-sm font-bold text-slate-500">🇻🇳 {t("Người Việt", "ベトナム人", "Vietnamese speakers")}</div>
              <p lang="vi">{s.noteVi}</p>
            </div>
          )}
          {showJa(e) && s.noteJa && (
            <div className="whitespace-pre-line">
              <div className="text-sm font-bold text-slate-500">🇯🇵 {t("Người Nhật", "日本人", "Japanese speakers")}</div>
              <p lang="ja">{s.noteJa}</p>
            </div>
          )}
        </section>
      )}
      </div>

      <div className="space-y-4">
      <section className="card space-y-2">
        <h2 className="text-lg font-bold">🔊 {t("Từ ví dụ", "例の単語", "Example words")}</h2>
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
          <h2 className="text-lg font-bold">👂 {t("Cặp từ dễ nhầm", "間違えやすいペア", "Minimal pairs")}</h2>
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
