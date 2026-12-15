import type { Viewport } from "next";
import { KidShell } from "@/components/kids/kid-shell";
import { requireUser } from "@/lib/auth";

export const viewport: Viewport = { themeColor: "#fff7ed" };

export default async function KidsLayout({ children }: LayoutProps<"/kids">) {
  const { user, parent } = await requireUser();
  return (
    <KidShell settings={user.kid} kidMode={!!parent} hasAdultHome={user.role !== "kid"}>
      {children}
    </KidShell>
  );
}
