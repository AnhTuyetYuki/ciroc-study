"use client";

import { useState } from "react";
import { useT } from "@/components/ui-lang";

function newQuestion() {
  const a = 6 + Math.floor(Math.random() * 9);
  const b = 3 + Math.floor(Math.random() * 7);
  return { a, b };
}

/** Khóa dành cho bố mẹ: giải phép cộng (bé 3 tuổi chưa làm được) */
export function ParentGate({ title: titleProp, onPass, onCancel }: {
  title?: string;
  onPass: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const title = titleProp ?? t("Dành cho bố mẹ", "保護者の方へ", "For parents");
  const [q, setQ] = useState(newQuestion);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 text-slate-800 select-text" role="dialog" aria-modal="true" aria-label={title}>
      <form
        className="card float-in w-full max-w-xs text-center"
        onSubmit={(e) => {
          e.preventDefault();
          if (Number(value) === q.a + q.b) onPass();
          else {
            setWrong(true);
            setValue("");
            setQ(newQuestion());
          }
        }}
      >
        <p className="text-lg font-bold">🔒 {title}</p>
        <p className="mt-3 text-slate-600">
          {q.a} + {q.b} = ?
        </p>
        <input
          autoFocus
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
          aria-label={t("Kết quả", "答え", "Answer")}
          className="mt-3 w-full rounded-2xl border-2 border-amber-200 bg-white px-4 py-3 text-center text-2xl text-slate-800 outline-none select-text focus:border-amber-400"
        />
        {wrong && <p className="mt-2 text-sm text-rose-600">{t("Chưa đúng, thử phép tính mới nhé.", "ちがいます。新しい計算をどうぞ。", "Not quite, try a new sum.")}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} className="btn bg-slate-100 text-slate-700">{t("Đóng", "閉じる", "Close")}</button>
          <button className="btn bg-amber-400 text-white">OK</button>
        </div>
      </form>
    </div>
  );
}
