import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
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
    <div>
      <PageHead back={{ href: "/admin/vocab/ipa", label: "IPA" }} title={<span className="font-mono text-sky-700">/{s.symbol}/</span>} />
      <section className="card">
        <IpaForm sound={s} />
      </section>
      <form action={removeVocab} className="mt-4 text-right">
        <input type="hidden" name="kind" value="ipa" />
        <input type="hidden" name="id" value={s.id} />
        <input type="hidden" name="back" value="/admin/vocab/ipa" />
        <ConfirmButton message={`Xóa âm /${s.symbol}/?`}>Xóa âm</ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/vocab/ipa", label: "IPA" }} />
    </div>
  );
}
