"use client";

import { useActionState, useState } from "react";
import { EXPLAIN_OPTIONS } from "@/content/vocab";
import type { User } from "@/lib/users";
import { addUser, editUser } from "./actions";
import { useT } from "@/components/ui-lang";
import { ROLE_LABEL, UI_LANGS } from "@/lib/i18n";

const ROLE_OPTIONS = ["kid", "learner", "admin"] as const;

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";

export function UserForm({ user, avatars }: { user?: User; avatars: string[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(user ? editUser : addUser, null);
  const [avatar, setAvatar] = useState(user?.avatar ?? avatars[0]);
  // Báo lỗi thì giữ lại những gì đã nhập (form tự xóa sau mỗi lần gửi)
  const v = { ...(user && { name: user.name, loginId: user.loginId, role: user.role, explain: user.explain, ui: user.ui }), ...state?.values };
  return (
    <form action={action} key={JSON.stringify(state)} {...(user && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {user && <input type="hidden" name="id" value={user.id} />}
      <input type="hidden" name="avatar" value={avatar} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="block text-sm">
          {t("Tên hiển thị", "表示名", "Display name")}
          <input name="name" required maxLength={20} defaultValue={v.name} className={input} />
        </label>
        <label className="block text-sm">
          {t("ID đăng nhập", "ログイン ID", "Login ID")}
          <input name="loginId" required autoCapitalize="none" autoCorrect="off" defaultValue={v.loginId} className={input} />
        </label>
        <label className="block text-sm">
          {t("Vai trò", "役割", "Role")}
          <select name="role" defaultValue={v.role ?? "kid"} className={input}>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{t(...ROLE_LABEL[r])}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {t("Ngôn ngữ trang", "画面の言語", "Page language")}
          <select name="ui" defaultValue={v.ui ?? "ja"} className={input}>
            {UI_LANGS.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {t("Ngôn ngữ giải thích (khu người lớn)", "意味・訳の言語（大人エリア）", "Meanings & translations (adult area)")}
          <select name="explain" defaultValue={v.explain ?? "both"} className={input}>
            {EXPLAIN_OPTIONS.map((o) => (
              <option key={o.v} value={o.v}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {user ? t("Mật khẩu mới (bỏ trống nếu không đổi)", "新しいパスワード（変更しない場合は空欄）", "New password (leave blank to keep)") : t("Mật khẩu", "パスワード", "Password")}
          <input name="password" type="password" autoComplete="new-password" required={!user} className={input} />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("Hình đại diện", "アイコン", "Avatar")} data-dirty-on-click>
        {avatars.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={a === avatar}
            onClick={() => setAvatar(a)}
            className={`rounded-xl p-1 text-3xl ${a === avatar ? "bg-amber-200 ring-2 ring-amber-400" : "hover:bg-amber-50"}`}
          >
            {a}
          </button>
        ))}
      </div>
      {state?.error && <p className="text-rose-600" role="alert">{state.error}</p>}
      {state?.ok && <p className="text-emerald-600" role="status">{state.ok}</p>}
      <button disabled={pending} className={`btn bg-amber-400 text-white hover:bg-amber-500 disabled:opacity-50 ${user ? "save-own" : ""}`}>
        {user ? t("Lưu", "保存", "Save") : t("Thêm", "追加", "Add")}
      </button>
    </form>
  );
}

export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button
      className="rounded-xl px-3 py-1 text-sm text-rose-600 hover:bg-rose-50"
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
