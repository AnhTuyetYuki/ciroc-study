"use client";

import { useActionState } from "react";
import { login } from "../actions";

const input = "w-full rounded-2xl border-2 border-amber-200 px-4 py-3 text-lg outline-none focus:border-amber-400";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="card mt-8 space-y-4">
      <input name="loginId" required autoFocus={!state} autoCapitalize="none" autoCorrect="off" autoComplete="username" defaultValue={state?.loginId} key={state ? "retry" : "new"} placeholder="ID" aria-label="ID" className={input} />
      <input type="password" name="password" required autoFocus={!!state} autoComplete="current-password" placeholder="Mật khẩu" aria-label="Mật khẩu" className={input} />
      {state && <p className="text-rose-600" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn w-full bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50">
        Đăng nhập
      </button>
    </form>
  );
}
