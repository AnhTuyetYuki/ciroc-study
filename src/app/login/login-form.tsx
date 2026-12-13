"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="card mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <input
        type="password"
        name="password"
        required
        autoFocus
        autoComplete="current-password"
        placeholder="Mật khẩu"
        aria-label="Mật khẩu"
        className="w-full rounded-2xl border-2 border-amber-200 px-4 py-3 text-lg outline-none focus:border-amber-400"
      />
      {error && <p className="text-rose-600" role="alert">{error}</p>}
      <button disabled={pending} className="btn w-full bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50">
        Vào học 🚀
      </button>
    </form>
  );
}
