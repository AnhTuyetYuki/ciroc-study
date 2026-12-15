import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";

export default async function Root() {
  const s = await getSession();
  redirect(s ? homeFor(s.user.role) : "/login");
}
