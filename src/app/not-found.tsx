import Link from "next/link";
import { getT } from "@/lib/i18n-server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="mt-16 px-4 text-center">
      <div className="text-6xl">🙈</div>
      <p className="mt-4 text-xl font-bold">{t("Không tìm thấy trang", "ページが見つかりません", "Page not found")}</p>
      <Link href="/" className="btn mt-6 bg-slate-100">{t("Về trang đầu", "トップへ戻る", "Back to start")}</Link>
    </main>
  );
}
