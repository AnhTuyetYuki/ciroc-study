"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/components/ui-lang";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const DIRTY = "form[data-save][data-dirty]";

/**
 * Thanh lưu dính ở cuối màn hình: một nút Lưu chung cho mọi form sửa trên trang (form có data-save).
 * - Gõ/chọn trong form → hiện "● Chưa lưu"; rời trang lúc đó thì hỏi lại.
 * - Ctrl+S (⌘S) để lưu.
 * - Nút Lưu riêng của các form (class save-own) được ẩn khi trang có thanh này.
 * Đặt làm phần tử cuối cùng của trang.
 */
export function SaveBar({ back }: { back?: { href: string; label?: string } }) {
  const t = useT();
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);

  const save = useCallback(async () => {
    const forms = [...document.querySelectorAll<HTMLFormElement>(DIRTY)];
    if (!forms.length) {
      setMsg({ ok: t("Chưa có thay đổi nào.", "変更はありません。", "No changes yet.") });
      return;
    }
    for (const f of forms) {
      if (!f.reportValidity()) return;
    }
    setSaving(true);
    setMsg(null);
    for (const f of forms) {
      f.removeAttribute("data-dirty");
      f.requestSubmit();
    }
    // chờ các form gửi xong (form đặt data-pending="true" khi đang gửi)
    const t0 = Date.now();
    await sleep(400);
    while (Date.now() - t0 < 120_000 && document.querySelector("form[data-save][data-pending='true']")) await sleep(150);
    await sleep(150);
    const errors = [...document.querySelectorAll("form[data-save] [role=alert]")];
    for (const e of errors) e.closest("form")?.setAttribute("data-dirty", "1");
    setSaving(false);
    setDirty(!!document.querySelector(DIRTY));
    if (errors.length) {
      errors[0].scrollIntoView({ block: "center", behavior: "smooth" });
      setMsg({ error: t("Chưa lưu được: xem chỗ báo đỏ.", "保存できませんでした。赤い表示を確認してください。", "Not saved: check the items in red.") });
    } else {
      setMsg({ ok: t("Đã lưu ✓", "保存しました ✓", "Saved ✓") });
    }
  }, [t]);

  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  useEffect(() => {
    const mark = (e: Event) => {
      const t = e.target as Element | null;
      const f = t?.closest?.("form[data-save]");
      if (!f) return;
      if (e.type === "click" && !t?.closest("[data-dirty-on-click]")) return;
      f.setAttribute("data-dirty", "1");
      setDirty(true);
      setMsg(null);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveRef.current();
      }
    };
    const unload = (e: BeforeUnloadEvent) => {
      if (document.querySelector(DIRTY)) e.preventDefault();
    };
    const leave = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.getAttribute("target") || !document.querySelector(DIRTY)) return;
      if (!confirm(t("Có thay đổi chưa lưu. Rời trang mà không lưu?", "保存していない変更があります。保存せずに移動しますか？", "You have unsaved changes. Leave without saving?"))) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("input", mark, true);
    document.addEventListener("change", mark, true);
    document.addEventListener("click", mark, true);
    document.addEventListener("click", leave, true);
    document.addEventListener("keydown", key);
    window.addEventListener("beforeunload", unload);
    return () => {
      document.removeEventListener("input", mark, true);
      document.removeEventListener("change", mark, true);
      document.removeEventListener("click", mark, true);
      document.removeEventListener("click", leave, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", unload);
    };
  }, [t]);

  return (
    <div className="save-bar sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-3 border-t border-amber-200 bg-white/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:-mx-8 lg:px-8">
      <div className="min-w-0 flex-1 text-sm" aria-live="polite">
        {saving ? (
          <span className="text-slate-500">{t("Đang lưu…", "保存中…", "Saving…")}</span>
        ) : msg?.error ? (
          <span className="font-bold text-rose-600">{msg.error}</span>
        ) : dirty ? (
          <span className="font-bold text-amber-600">● {t("Chưa lưu", "未保存", "Unsaved")}</span>
        ) : msg?.ok ? (
          <span className="text-emerald-600">{msg.ok}</span>
        ) : (
          <span className="hidden text-slate-400 sm:inline">{t("Ctrl + S để lưu nhanh", "Ctrl + S で保存", "Ctrl + S to save")}</span>
        )}
      </div>
      {back && (
        <Link href={back.href} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">
          ← {back.label ?? t("Quay lại", "戻る", "Back")}
        </Link>
      )}
      <button type="button" onClick={() => void save()} disabled={saving} className="btn bg-amber-400 px-6 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
        💾 {t("Lưu", "保存", "Save")}
      </button>
    </div>
  );
}
