import Link from "next/link";
import { IPA_KIND_LABEL, type IpaKind } from "@/content/vocab";
import { Meaning } from "@/components/meaning";
import { requireUser } from "@/lib/auth";
import { listIpa, listPairs } from "@/lib/vocab";

export default async function IpaHome() {
  const { user } = await requireUser(["admin", "learner"]);
  const sounds = listIpa();
  const pairs = listPairs();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">🔤 Phát âm (IPA)</h1>
        <Meaning
          vi="44 âm của tiếng Anh-Mỹ. Chạm vào một âm để xem cách đặt miệng, lưỡi và nghe từ ví dụ."
          ja="アメリカ英語の44の音。音をタップすると口と舌の形、例の単語が見られます。"
          explain={user.explain}
          className="block text-sm text-slate-500"
          sub="text-slate-500"
        />
      </div>
      {pairs.length > 0 && (
        <Link href="/learn/ipa/pairs" className="btn w-full bg-violet-400 py-4 text-white hover:bg-violet-500">
          👂 Luyện nghe cặp từ dễ nhầm ({pairs.length} cặp)
        </Link>
      )}
      {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => {
        const list = sounds.filter((s) => s.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="space-y-2">
            <h2 className="text-xl font-bold">
              <Meaning vi={IPA_KIND_LABEL[k].vi} ja={IPA_KIND_LABEL[k].ja} explain={user.explain} /> <span className="text-sm font-normal text-slate-400">({list.length})</span>
            </h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {list.map((s) => (
                <Link key={s.id} href={`/learn/ipa/${s.id}`} className="card px-2 py-3 text-center transition hover:-translate-y-0.5">
                  <div className="font-mono text-3xl font-bold text-sky-700">/{s.symbol}/</div>
                  <div className="truncate text-sm text-slate-500">{s.examples[0]?.en}</div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
