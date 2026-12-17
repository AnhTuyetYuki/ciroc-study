import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getIpa } from "@/lib/vocab";
import { ConfirmButton } from "../../../forms";
import { removeVocab } from "../../actions";
import { IpaForm } from "../../forms";

export default async function IpaSoundAdmin({ params }: PageProps<"/admin/vocab/ipa/[id]">) {
  await requireUser(["admin"]);
  const s = getIpa((await params).id, { includeHidden: true });
  if (!s) notFound();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/vocab/ipa" className="text-sm text-slate-500 hover:underline">
          ← IPA
        </Link>
        <h1 className="font-mono text-4xl font-extrabold text-sky-700">/{s.symbol}/</h1>
      </div>
      <section className="card">
        <IpaForm sound={s} />
      </section>
      <form action={removeVocab} className="text-right">
        <input type="hidden" name="kind" value="ipa" />
        <input type="hidden" name="id" value={s.id} />
        <input type="hidden" name="back" value="/admin/vocab/ipa" />
        <ConfirmButton message={`Xóa âm /${s.symbol}/?`}>Xóa âm</ConfirmButton>
      </form>
    </div>
  );
}
