"use client";

import { useRouter } from "next/navigation";
import { useActionState, useTransition } from "react";
import { useT } from "@/components/ui-lang";
import { UI_LANGS, type UiLang } from "@/lib/i18n";
import { chooseUi, login } from "../actions";

const input = "w-full rounded-2xl border-2 border-amber-200 px-4 py-3 text-lg outline-none focus:border-amber-400";

export function LoginForm() {
  const t = useT();
  const [state, action, pending] = useActionState(login, null);
  const pw = t("Mật khẩu", "パスワード", "Password");
  return (
    <form action={action} className="card mt-8 space-y-4">
      <input name="loginId" required autoFocus={!state} autoCapitalize="none" autoCorrect="off" autoComplete="username" defaultValue={state?.loginId} key={state ? "retry" : "new"} placeholder="ID" aria-label="ID" className={input} />
      <input type="password" name="password" required autoFocus={!!state} autoComplete="current-password" placeholder={pw} aria-label={pw} className={input} />
      {state && <p className="text-rose-600" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn w-full bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50">
        {t("Đăng nhập", "ログイン", "Log in")}
      </button>
    </form>
  );
}

/** Đổi ngôn ngữ trang khi chưa đăng nhập */
export function UiSwitch({ value }: { value: UiLang }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-1 text-sm text-slate-500">
      <span aria-hidden>🌐</span>
      <select
        value={value}
        disabled={pending}
        aria-label="Language"
        onChange={(e) =>
          start(async () => {
            await chooseUi(e.target.value as UiLang);
            router.refresh();
          })
        }
        className="rounded-lg border border-amber-200 bg-white px-1.5 py-1"
      >
        {UI_LANGS.map((o) => (
          <option key={o.v} value={o.v}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
