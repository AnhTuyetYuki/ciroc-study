import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getIpa } from "@/lib/vocab";
import { ConfirmButton } from "../../../forms";
import { removeVocab } from "../../actions";
import { IpaForm } from "../../forms";
import { getT } from "@/lib/i18n-server";

export default async function IpaSoundAdmin({ params }: PageProps<"/admin/vocab/ipa/[id]">) {
  await requireUser(["admin"]);
  const t = await getT();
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
        <ConfirmButton message={t(`Xóa âm /${s.symbol}/?`, `音 /${s.symbol}/ を削除しますか？`, `Delete the sound /${s.symbol}/?`)}>{t("Xóa âm", "音を削除", "Delete sound")}</ConfirmButton>
      </form>
      <SaveBar back={{ href: "/admin/vocab/ipa", label: "IPA" }} />
    </div>
  );
}
