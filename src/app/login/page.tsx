import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  if (await isLoggedIn()) redirect("/");
  return (
    <div className="mx-auto mt-16 max-w-sm text-center">
      <div className="text-7xl">📚</div>
      <h1 className="mt-4 text-3xl font-extrabold">Học tiếng Anh</h1>
      <p className="mt-2 text-slate-500">Nhập mật khẩu của gia đình để bắt đầu</p>
      <LoginForm next={typeof next === "string" ? next : "/"} />
    </div>
  );
}
