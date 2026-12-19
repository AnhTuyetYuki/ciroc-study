import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { getT, getUi } from "@/lib/i18n-server";
import { countUsers } from "@/lib/users";
import { LoginForm, UiSwitch } from "./form";

export default async function LoginPage() {
  const s = await getSession();
  if (s) redirect(homeFor(s.user.role));
  const empty = countUsers() === 0;
  const t = await getT();
  return (
    <main className="mx-auto max-w-sm px-4 pt-12 text-center">
      <div className="flex justify-end">
        <UiSwitch value={await getUi()} />
      </div>
      <div className="text-7xl">📚</div>
      <h1 className="mt-4 text-3xl font-extrabold">{t("Học tiếng Anh", "英語を学ぼう", "Learn English")}</h1>
      <p className="mt-2 text-slate-500">English · Tiếng Việt · 日本語</p>
      {empty ? (
        <div className="card mt-8 text-left text-sm">
          <p className="font-bold">{t("Chưa có tài khoản nào.", "アカウントがまだありません。", "There are no accounts yet.")}</p>
          <p className="mt-2">{t("Tạo tài khoản quản lý đầu tiên bằng lệnh:", "次のコマンドで最初の管理者アカウントを作成します：", "Create the first admin account with:")}</p>
          <pre className="mt-2 rounded-xl bg-slate-100 p-3">npm run admin:create</pre>
          <p className="mt-2 text-slate-500">{t("Trên server:", "サーバーでは：", "On the server:")} docker compose exec app node scripts/create-admin.mjs</p>
        </div>
      ) : (
        <LoginForm />
      )}
    </main>
  );
}
