import type { Metadata, Viewport } from "next";
import { UiProvider } from "@/components/ui-lang";
import { HTML_LANG } from "@/lib/i18n";
import { getT, getUi } from "@/lib/i18n-server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Học tiếng Anh cùng gia đình", "家族で英語を学ぼう", "Family English"),
    description: t("Trang học tiếng Anh của gia đình", "家族のための英語学習サイト", "Our family's English learning site"),
    // Trang dùng riêng: không cho máy tìm kiếm lập chỉ mục
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: "English", statusBarStyle: "default" },
  };
}

export const viewport: Viewport = {
  themeColor: "#fffbeb",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ui = await getUi();
  return (
    <html lang={HTML_LANG[ui]}>
      <body className="min-h-dvh">
        <UiProvider value={ui}>{children}</UiProvider>
      </body>
    </html>
  );
}
