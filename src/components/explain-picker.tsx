"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { saveMyExplain } from "@/app/actions";
import { EXPLAIN_OPTIONS, type Explain } from "@/content/vocab";

/** Nhãn ngắn cho thanh menu (đủ chỗ trên điện thoại) */
const SHORT: Record<Explain, string> = { both: "VI + 日", vi: "VI", ja: "日本語" };

/** Chọn ngôn ngữ giải thích (lưu vào tài khoản) */
export function ExplainPicker({ value }: { value: Explain }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex shrink-0 items-center gap-1 text-sm text-slate-500" title="Ngôn ngữ giải thích">
      <span aria-hidden className="hidden sm:inline">🌐</span>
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
          <option key={o.v} value={o.v} title={o.label}>
            {SHORT[o.v]}
          </option>
        ))}
      </select>
    </label>
  );
}
