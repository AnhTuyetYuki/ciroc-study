import type { Viewport } from "next";
import { KidShell } from "@/components/kids/kid-shell";
import { requireUser } from "@/lib/auth";
import { getCharacters } from "@/lib/kid-characters";
import { availableAudio } from "@/lib/tts-server";

export const viewport: Viewport = { themeColor: "#fff7ed" };

export default async function KidsLayout({ children }: LayoutProps<"/kids">) {
  const { user, parent } = await requireUser();
  return (
    <KidShell settings={user.kid} audio={availableAudio()} characters={getCharacters()} kidMode={!!parent} hasAdultHome={user.role !== "kid"}>
      {children}
    </KidShell>
  );
}
