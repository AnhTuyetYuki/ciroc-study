import Link from "next/link";
import { logout } from "@/app/actions";
import { Credits } from "@/components/credits";
import { AccentPicker, AccentProvider } from "@/components/accent";
import { ExplainPicker } from "@/components/explain-picker";
import { primaryOf } from "@/content/accent";
import { WordVoice } from "@/components/word-voice";
import { requireUser } from "@/lib/auth";
import { getAdultVoices } from "@/lib/tts-server";

export default async function AdultLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser(["admin", "learner"]);
  const links = [
    { href: "/home", icon: "🏠", label: "Trang chủ" },
    { href: "/learn", icon: "📖", label: "Từ vựng" },
    { href: "/learn/ipa", icon: "🔤", label: "Phát âm" },
    { href: "/learn/grammar", icon: "📘", label: "Ngữ pháp" },
    { href: "/learn/read", icon: "📰", label: "Đọc hiểu" },
    { href: "/learn/stats", icon: "📊", label: "Thống kê" },
    { href: "/kids/start", icon: "🧸", label: "Khu bé" },
    ...(user.role === "admin" ? [{ href: "/admin", icon: "⚙️", label: "Quản lý" }] : []),
  ];
  return (
    <>
      <WordVoice voices={getAdultVoices()} primary={primaryOf(user.accent)} />
      <header className="sticky top-0 z-30 h-12 border-b border-amber-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1800px] items-center gap-2 px-4 lg:px-8">
          <Link href="/home" className="flex shrink-0 items-center gap-1.5 font-extrabold" title={user.name}>
            <span className="text-2xl">{user.avatar}</span>
            <span className="hidden max-w-24 truncate md:inline">{user.name}</span>
          </Link>
          <nav className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} title={l.label} className="flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 hover:bg-amber-100">
                <span>{l.icon}</span>
                <span className="hidden lg:inline">{l.label}</span>
              </Link>
            ))}
          </nav>
          <AccentPicker value={user.accent} />
          <ExplainPicker value={user.explain} />
          <form action={logout} className="shrink-0">
            <button className="rounded-xl px-2 py-1.5 text-sm text-slate-500 hover:bg-slate-100" title="Đăng xuất" aria-label="Đăng xuất">
              <span className="hidden sm:inline">Đăng xuất</span>
              <span className="sm:hidden">⏏</span>
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1800px] px-4 pb-6 lg:px-8">
        <AccentProvider value={user.accent}>{children}</AccentProvider>
      </main>
      <Credits />
    </>
  );
}
