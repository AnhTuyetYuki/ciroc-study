import Link from "next/link";
import { IPA_KIND_LABEL, type IpaKind } from "@/content/vocab";
import { requireUser } from "@/lib/auth";
import { listIpa, listPairs } from "@/lib/vocab";
import { IpaForm, PairsForm } from "../forms";
import { VocabMove } from "../move-buttons";

export default async function IpaAdmin() {
  await requireUser(["admin"]);
  const sounds = listIpa({ includeHidden: true });
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/vocab" className="text-sm text-slate-500 hover:underline">
          ← Từ vựng
        </Link>
        <h1 className="text-3xl font-extrabold">🔤 Phát âm IPA</h1>
      </div>
      {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => {
        const list = sounds.filter((s) => s.kind === k);
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-xl font-bold">
              {IPA_KIND_LABEL[k].vi} ({list.length})
            </h2>
            <ul className="card divide-y divide-slate-100 py-1">
              {list.map((s) => {
                const i = sounds.indexOf(s);
                return (
                  <li key={s.id} className={`flex items-center gap-3 py-2 ${s.hidden ? "opacity-60" : ""}`}>
                    <VocabMove kind="ipa" id={s.id} first={i === 0} last={i === sounds.length - 1} />
                    <span className="w-16 font-mono text-2xl font-bold text-sky-700">/{s.symbol}/</span>
                    <Link href={`/admin/vocab/ipa/${s.id}`} className="min-w-0 flex-1 hover:underline">
                      <div className="truncate">{s.examples.map((e) => e.en).join(", ")}</div>
                      <div className="text-xs text-slate-500">
                        {s.howtoVi ? "✓ hướng dẫn" : <span className="text-amber-600">chưa có hướng dẫn</span>}
                        {s.hidden && " · đang ẩn"}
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
        <summary className="cursor-pointer font-bold">＋ Thêm âm</summary>
        <div className="mt-3">
          <IpaForm />
        </div>
      </details>
      <section className="card space-y-2">
        <h2 className="text-xl font-bold">👂 Cặp từ dễ nhầm</h2>
        <PairsForm pairs={listPairs({ includeHidden: true })} />
      </section>
    </div>
  );
}
