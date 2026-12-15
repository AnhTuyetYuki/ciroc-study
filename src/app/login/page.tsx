import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import { countUsers } from "@/lib/users";
import { LoginForm } from "./form";

export default async function LoginPage() {
  const s = await getSession();
  if (s) redirect(homeFor(s.user.role));
  const empty = countUsers() === 0;
  return (
    <main className="mx-auto max-w-sm px-4 pt-16 text-center">
      <div className="text-7xl">📚</div>
      <h1 className="mt-4 text-3xl font-extrabold">Học tiếng Anh</h1>
      <p className="mt-2 text-slate-500">English · Tiếng Việt · 日本語</p>
      {empty ? (
        <div className="card mt-8 text-left text-sm">
          <p className="font-bold">Chưa có tài khoản nào.</p>
          <p className="mt-2">Tạo tài khoản quản lý đầu tiên bằng lệnh:</p>
          <pre className="mt-2 rounded-xl bg-slate-100 p-3">npm run admin:create</pre>
          <p className="mt-2 text-slate-500">Trên server: docker compose exec app node scripts/create-admin.mjs</p>
        </div>
      ) : (
        <LoginForm />
      )}
    </main>
  );
}
