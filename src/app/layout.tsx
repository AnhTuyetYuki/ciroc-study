import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Học tiếng Anh cùng gia đình",
  description: "Trang học tiếng Anh của gia đình",
  // Trang dùng riêng: không cho máy tìm kiếm lập chỉ mục
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "English", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fffbeb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-dvh">
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
