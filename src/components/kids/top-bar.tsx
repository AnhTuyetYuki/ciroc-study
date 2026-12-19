"use client";

import Link from "next/link";
import { Emoji } from "../emoji";
import { useT } from "@/components/ui-lang";

/** Thanh trên cùng của khu bé: nút về (to, dễ bấm) + hình danh mục + nút bên phải */
export function KidTopBar({ back, emoji, children }: { back?: string; emoji?: string; children?: React.ReactNode }) {
  const t = useT();
  return (
    <div className="flex items-center gap-3 px-3 pt-3">
      {back && (
        <Link href={back} aria-label={t("Quay lại", "戻る", "Back")} className="rounded-full bg-white/80 p-2 shadow-sm ring-1 ring-black/5 active:scale-90">
          <Emoji e={back === "/kids" ? "🏠" : "⬅️"} className="h-10 w-10 sm:h-12 sm:w-12" />
        </Link>
      )}
      {emoji && <Emoji e={emoji} className="h-10 w-10 sm:h-12 sm:w-12" />}
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}
