import Link from "next/link";
import { IPA_KIND_LABEL, type IpaKind } from "@/content/vocab";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { listIpa, listPairs } from "@/lib/vocab";
import { IpaForm, PairsForm } from "../forms";
import { VocabMove } from "../move-buttons";
import { getT } from "@/lib/i18n-server";

export default async function IpaAdmin() {
  await requireUser(["admin"]);
  const t = await getT();
  const sounds = listIpa({ includeHidden: true });
  return (
    <div>
      <PageHead back={{ href: "/admin/vocab", label: t("Từ vựng", "単語", "Vocabulary") }} title={t("🔤 Phát âm IPA", "🔤 IPA 発音", "🔤 IPA pronunciation")} sub={`${sounds.length} ${t("âm", "音", "sounds")}`} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="space-y-4">
      {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => {
        const list = sounds.filter((s) => s.kind === k);
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-xl font-bold">
              {t(IPA_KIND_LABEL[k].vi, IPA_KIND_LABEL[k].ja, IPA_KIND_LABEL[k].en)} ({list.length})
            </h2>
            <ul className="grid gap-x-4 rounded-2xl bg-white px-3 py-1 shadow-sm ring-1 ring-black/5 md:grid-cols-2">
              {list.map((s) => {
                const i = sounds.indexOf(s);
                return (
                  <li key={s.id} className={`flex items-center gap-3 border-b border-slate-100 py-1.5 ${s.hidden ? "opacity-60" : ""}`}>
                    <VocabMove kind="ipa" id={s.id} first={i === 0} last={i === sounds.length - 1} />
                    <span className="w-16 font-mono text-2xl font-bold text-sky-700">/{s.symbol}/</span>
                    <Link href={`/admin/vocab/ipa/${s.id}`} className="min-w-0 flex-1 hover:underline">
                      <div className="truncate">{s.examples.map((e) => e.en).join(", ")}</div>
                      <div className="text-xs text-slate-500">
                        {s.howtoVi ? `✓ ${t("hướng dẫn", "説明あり", "guide")}` : <span className="text-amber-600">{t("chưa có hướng dẫn", "説明なし", "no guide")}</span>}
                        {s.hidden && ` · ${t("đang ẩn", "非表示", "hidden")}`}
                      </div>
                    </Link>
                    <span className="text-slate-400">›</span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <details className="card">
        <summary className="cursor-pointer font-bold">{t("＋ Thêm âm", "＋ 音を追加", "＋ Add sound")}</summary>
        <div className="mt-3">
          <IpaForm />
        </div>
      </details>
      </div>
      <section className="card space-y-2">
        <h2 className="text-xl font-bold">{t("👂 Cặp từ dễ nhầm", "👂 まぎらわしいペア", "👂 Minimal pairs")}</h2>
        <PairsForm pairs={listPairs({ includeHidden: true })} />
      </section>
      </div>
      <SaveBar back={{ href: "/admin/vocab", label: t("Từ vựng", "単語", "Vocabulary") }} />
    </div>
  );
}
