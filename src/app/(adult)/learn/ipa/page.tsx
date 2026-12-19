import Link from "next/link";
import { primaryOf, soundShown, symbolFor, varietiesOf } from "@/content/accent";
import { IPA_KIND_LABEL, type IpaKind } from "@/content/vocab";
import { Flag } from "@/components/accent";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { listIpa, listPairs } from "@/lib/vocab";
import { getT } from "@/lib/i18n-server";

export default async function IpaHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const vs = varietiesOf(user.accent);
  const primary = primaryOf(user.accent);
  const sounds = listIpa().filter((s) => soundShown(s, vs));
  const pairs = listPairs();
  return (
    <div>
      <PageHead
        title={`🔤 ${t("Phát âm (IPA)", "発音（IPA）", "Pronunciation (IPA)")}`}
        actions={
          pairs.length > 0 && (
            <Link href="/learn/ipa/pairs" className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              👂 {t("Cặp từ dễ nhầm", "間違えやすいペア", "Minimal pairs")} ({pairs.length})
            </Link>
          )
        }
      />
      <div className="space-y-4">
        <p className="text-sm text-slate-500">
          {t(
            `${sounds.length} âm của tiếng Anh${vs.length > 1 ? " (🇬🇧 Anh-Anh trước, 🇺🇸 Anh-Mỹ bên dưới nếu khác)" : vs[0] === "uk" ? "-Anh" : "-Mỹ"}. Chạm vào một âm để xem cách đặt miệng, lưỡi và nghe từ ví dụ.`,
            `英語の${sounds.length}の音${vs.length > 1 ? "（🇬🇧イギリス英語、違う場合は下に🇺🇸アメリカ英語）" : vs[0] === "uk" ? "（イギリス英語）" : "（アメリカ英語）"}。音をタップすると口と舌の形、例の単語が見られます。`,
            `${sounds.length} sounds of ${vs.length > 1 ? "English (🇬🇧 British first, 🇺🇸 American below if different)" : vs[0] === "uk" ? "British English" : "American English"}. Tap a sound to see the mouth position and hear example words.`,
          )}
        </p>
      {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => {
        const list = sounds.filter((s) => s.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-lg font-bold">
              {t(IPA_KIND_LABEL[k].vi, IPA_KIND_LABEL[k].ja, IPA_KIND_LABEL[k].en)} <span className="text-sm font-normal text-slate-400">({list.length})</span>
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
              {list.map((s) => (
                <Link key={s.id} href={`/learn/ipa/${s.id}`} className="rounded-2xl bg-white px-2 py-2 text-center shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-amber-300">
                  <div className="font-mono text-2xl font-bold text-sky-700">/{symbolFor(s, primary)}/</div>
                  {vs.length > 1 && symbolFor(s, "us") !== symbolFor(s, "uk") && (
                    <div className="font-mono text-xs text-slate-400">
                      <Flag v="us" className="h-3 w-3" /> /{s.symbol}/
                    </div>
                  )}
                  {s.accent && (
                    <div className="text-xs text-slate-400">
                      <Flag v={s.accent} className="h-3 w-3" /> {s.accent === "uk" ? t("chỉ Anh-Anh", "イギリス英語のみ", "British only") : t("chỉ Anh-Mỹ", "アメリカ英語のみ", "American only")}
                    </div>
                  )}
                  <div className="truncate text-sm text-slate-500">{(s.examples.find((x) => (primary === "uk" ? x.ipaUk || x.ipa : x.ipa).includes(symbolFor(s, primary))) ?? s.examples[0])?.en}</div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      </div>
    </div>
  );
}
