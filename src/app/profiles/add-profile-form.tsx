"use client";

import { useActionState, useState } from "react";
import { addProfile } from "../actions";

export function AddProfileForm({ avatars }: { avatars: string[] }) {
  const [error, action, pending] = useActionState(addProfile, null);
  const [avatar, setAvatar] = useState(avatars[0]);
  return (
    <form action={action} className="card space-y-4">
      <h2 className="text-xl font-bold">Thêm người học</h2>
      <input
        name="name"
        required
        maxLength={20}
        placeholder="Tên (vd: Bé Na, Bố)"
        aria-label="Tên"
        className="w-full rounded-2xl border-2 border-amber-200 px-4 py-3 text-lg outline-none focus:border-amber-400"
      />
      <input type="hidden" name="avatar" value={avatar} />
      <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Hình đại diện">
        {avatars.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={a === avatar}
            onClick={() => setAvatar(a)}
            className={`rounded-2xl p-2 text-3xl transition ${a === avatar ? "bg-amber-200 ring-2 ring-amber-400" : "bg-slate-50"}`}
          >
            {a}
          </button>
        ))}
      </div>
      {error && <p className="text-rose-600" role="alert">{error}</p>}
      <button disabled={pending} className="btn w-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50">
        Thêm
      </button>
    </form>
  );
}
