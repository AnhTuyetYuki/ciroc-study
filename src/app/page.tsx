import Link from "next/link";
import { redirect } from "next/navigation";
import { requireLogin } from "@/lib/auth";
import { listProfiles } from "@/lib/data";
import { logout } from "./actions";

export default async function Home() {
  await requireLogin();
  const profiles = listProfiles();
  if (profiles.length === 0) redirect("/profiles");
  return (
    <div className="text-center">
      <h1 className="mt-6 text-3xl font-extrabold">Ai đang học hôm nay? 👋</h1>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {profiles.map((p) => (
          <Link key={p.id} href={`/p/${p.id}`} className="card pop transition hover:-translate-y-1">
            <div className="text-6xl">{p.avatar}</div>
            <div className="mt-2 text-xl font-bold">{p.name}</div>
          </Link>
        ))}
      </div>
      <div className="mt-10 flex justify-center gap-4 text-sm text-slate-500">
        <Link href="/profiles" className="underline">Quản lý người học</Link>
        <form action={logout}>
          <button className="underline">Đăng xuất</button>
        </form>
      </div>
    </div>
  );
}
