import Link from "next/link";
import { logout } from "@/app/actions";
import { Credits } from "@/components/credits";
import { ExplainPicker } from "@/components/explain-picker";
import { WordVoice } from "@/components/word-voice";
import { requireUser } from "@/lib/auth";
import { getAdultVoice } from "@/lib/tts-server";

export default async function AdultLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser(["admin", "learner"]);
  const links = [
    { href: "/home", label: "🏠 Trang chủ" },
    { href: "/learn", label: "📖 Từ vựng" },
    { href: "/learn/ipa", label: "🔤 Phát âm" },
    { href: "/learn/stats", label: "📊 Thống kê" },
    { href: "/kids/start", label: "🧸 Khu bé" },
    ...(user.role === "admin" ? [{ href: "/admin", label: "⚙️ Quản lý" }] : []),
  ];
  return (
    <>
      <WordVoice voice={getAdultVoice()} />
      <header className="border-b border-amber-100 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/home" className="flex items-center gap-2 font-extrabold">
            <span className="text-2xl">{user.avatar}</span>
            {user.name}
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl px-2.5 py-1.5 hover:bg-amber-100">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto">
            <ExplainPicker value={user.explain} />
          </div>
          <form action={logout}>
            <button className="text-sm text-slate-500 underline">Đăng xuất</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      <Credits />
    </>
  );
}
