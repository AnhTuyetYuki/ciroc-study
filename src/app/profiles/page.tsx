import Link from "next/link";
import { requireLogin } from "@/lib/auth";
import { AVATARS, listProfiles } from "@/lib/data";
import { removeProfile } from "../actions";
import { AddProfileForm } from "./add-profile-form";
import { ConfirmButton } from "./confirm-button";

export default async function ProfilesPage() {
  await requireLogin();
  const profiles = listProfiles();
  return (
    <div className="space-y-6">
      {profiles.length > 0 && (
        <Link href="/" className="text-slate-500">← Quay lại</Link>
      )}
      <h1 className="text-2xl font-extrabold">Người học</h1>
      {profiles.length > 0 ? (
        <ul className="card divide-y divide-slate-100">
          {profiles.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <span className="text-3xl">{p.avatar}</span>
              <span className="flex-1 text-lg font-bold">{p.name}</span>
              <form action={removeProfile}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton message={`Xóa "${p.name}" và toàn bộ tiến độ học?`}>Xóa</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-600">Chào mừng! Hãy tạo hồ sơ cho từng người học (bố, mẹ, các con…).</p>
      )}
      <AddProfileForm avatars={AVATARS} />
    </div>
  );
}
