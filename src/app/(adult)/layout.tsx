import Link from "next/link";
import { logout } from "@/app/actions";
import { Credits } from "@/components/credits";
import { AccentProvider } from "@/components/accent";
import { SettingsButton } from "@/components/settings-dialog";
import { getT } from "@/lib/i18n-server";
import { primaryOf } from "@/content/accent";
import { WordVoice } from "@/components/word-voice";
import { requireUser } from "@/lib/auth";
import { getAdultVoices } from "@/lib/tts-server";
import { currentLevel, levelsWithWords } from "@/lib/mission";

export default async function AdultLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser(["admin", "learner"]);
  const t = await getT();
  const links = [
    { href: "/home", icon: "🏠", label: t("Trang chủ", "ホーム", "Home") },
    { href: "/learn", icon: "📖", label: t("Từ vựng", "単語", "Vocabulary") },
    { href: "/learn/ipa", icon: "🔤", label: t("Phát âm", "発音", "Pronunciation") },
    { href: "/learn/grammar", icon: "📘", label: t("Ngữ pháp", "文法", "Grammar") },
    { href: "/learn/read", icon: "📰", label: t("Đọc hiểu", "読解", "Reading") },
    { href: "/learn/listen", icon: "🎧", label: t("Nghe", "リスニング", "Listening") },
    { href: "/learn/test", icon: "📝", label: t("Kiểm tra", "テスト", "Test") },
    { href: "/learn/stats", icon: "📊", label: t("Thống kê", "記録", "Progress") },
    { href: "/family", icon: "🏆", label: t("Cả nhà", "家族", "Family") },
    { href: "/kids/start", icon: "🧸", label: t("Khu bé", "キッズ", "Kids") },
    ...(user.role === "admin" ? [{ href: "/admin", icon: "🛠️", label: t("Quản lý", "管理", "Admin") }] : []),
  ];
  return (
    <>
      <WordVoice voices={getAdultVoices()} male={getAdultVoices("m")} primary={primaryOf(user.accent)} />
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
          <SettingsButton
            ui={user.ui}
            accent={user.accent}
            explain={user.explain}
            level={currentLevel(user)?.id ?? ""}
            levels={levelsWithWords().map((l) => ({ id: l.id, code: l.code, name: l.name }))}
          />
          <form action={logout} className="shrink-0">
            <button className="rounded-xl px-2 py-1.5 text-sm text-slate-500 hover:bg-slate-100" title={t("Đăng xuất", "ログアウト", "Log out")} aria-label={t("Đăng xuất", "ログアウト", "Log out")}>
              <span className="hidden sm:inline">{t("Đăng xuất", "ログアウト", "Log out")}</span>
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
