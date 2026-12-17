import Link from "next/link";
import { IPA_KIND_LABEL, type IpaKind } from "@/content/vocab";
import { Meaning } from "@/components/meaning";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { listIpa, listPairs } from "@/lib/vocab";

export default async function IpaHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const sounds = listIpa();
  const pairs = listPairs();
  return (
    <div>
      <PageHead
        title="🔤 Phát âm (IPA)"
        actions={
          pairs.length > 0 && (
            <Link href="/learn/ipa/pairs" className="btn bg-violet-400 px-4 py-2 text-white hover:bg-violet-500">
              👂 Cặp từ dễ nhầm ({pairs.length})
            </Link>
          )
        }
      />
      <div className="space-y-4">
        <Meaning
          vi="44 âm của tiếng Anh-Mỹ. Chạm vào một âm để xem cách đặt miệng, lưỡi và nghe từ ví dụ."
          ja="アメリカ英語の44の音。音をタップすると口と舌の形、例の単語が見られます。"
          explain={user.explain}
          className="block text-sm text-slate-500"
          sub="text-slate-500"
        />
      {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => {
        const list = sounds.filter((s) => s.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-lg font-bold">
              <Meaning vi={IPA_KIND_LABEL[k].vi} ja={IPA_KIND_LABEL[k].ja} explain={user.explain} /> <span className="text-sm font-normal text-slate-400">({list.length})</span>
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
              {list.map((s) => (
                <Link key={s.id} href={`/learn/ipa/${s.id}`} className="rounded-2xl bg-white px-2 py-2 text-center shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:ring-amber-300">
                  <div className="font-mono text-2xl font-bold text-sky-700">/{s.symbol}/</div>
                  <div className="truncate text-sm text-slate-500">{s.examples[0]?.en}</div>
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
