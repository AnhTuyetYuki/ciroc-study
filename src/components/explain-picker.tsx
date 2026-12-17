"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { saveMyExplain } from "@/app/actions";
import { EXPLAIN_OPTIONS, type Explain } from "@/content/vocab";

/** Chọn ngôn ngữ giải thích (lưu vào tài khoản) */
export function ExplainPicker({ value }: { value: Explain }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-1 text-sm text-slate-500">
      <span aria-hidden>🌐</span>
      <span className="sr-only">Ngôn ngữ giải thích</span>
      <select
        value={value}
        disabled={pending}
        onChange={(e) =>
          start(async () => {
            await saveMyExplain(e.target.value as Explain);
            router.refresh();
          })
        }
        className="rounded-lg border border-amber-200 bg-white px-1.5 py-1 text-sm"
      >
        {EXPLAIN_OPTIONS.map((o) => (
          <option key={o.v} value={o.v}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
