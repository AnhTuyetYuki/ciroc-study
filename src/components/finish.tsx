"use client";

import Link from "next/link";
import { useEffect } from "react";
import { speak } from "./speech";
import { useT } from "@/components/ui-lang";

export function Finish({ correct, total, backHref, againHref }: {
  correct: number;
  total: number;
  backHref: string;
  againHref?: string;
}) {
  const t = useT();
  const ratio = total ? correct / total : 0;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const msg = stars === 3 ? "Excellent!" : stars === 2 ? "Great job!" : "Good try!";
  useEffect(() => speak(msg, 0.9), [msg]);
  return (
    <div className="card pop mx-auto mt-8 max-w-2xl text-center">
      <div className="text-6xl">{"⭐".repeat(stars)}</div>
      <h2 className="mt-4 text-3xl font-extrabold">{msg}</h2>
      <p className="mt-2 text-lg text-slate-600">{t("Đúng ngay lần đầu", "1回目で正解", "Right first time")}: {correct}/{total}</p>
      <div className="mt-6 grid gap-3">
        {againHref && (
          // <a> để tải lại trang, chọn bộ từ mới cho lượt tiếp theo
          <a href={againHref} className="btn bg-amber-400 text-white hover:bg-amber-500">{t("Học tiếp", "もう一度", "Keep going")} 🔄</a>
        )}
        <Link href={backHref} className="btn bg-slate-100 hover:bg-slate-200">{t("Quay lại", "戻る", "Back")}</Link>
      </div>
    </div>
  );
}
