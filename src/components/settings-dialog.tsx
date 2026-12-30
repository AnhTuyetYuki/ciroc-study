"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveMyAccent, saveMyExplain, saveMyLevel, saveMyUi } from "@/app/actions";
import type { Accent } from "@/content/accent";
import type { Explain } from "@/content/vocab";
import { UI_LANGS, type UiLang } from "@/lib/i18n";
import { useT } from "./ui-lang";

type Opt<V extends string> = { v: V; label: string; hint?: string };

function Group<V extends string>({ name, title, hint, value, options, onChange, disabled }: { name: string; title: string; hint: string; value: V; options: Opt<V>[]; onChange: (v: V) => void; disabled: boolean }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-base font-bold">{title}</legend>
      <p className="text-xs text-slate-500">{hint}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((o) => (
          <label
            key={o.v}
            className={`flex cursor-pointer flex-col rounded-2xl px-3 py-2 ring-2 transition ${value === o.v ? "bg-amber-50 ring-amber-400" : "bg-white ring-slate-200 hover:ring-amber-200"}`}
          >
            <span className="flex items-center gap-2 font-bold">
              <input type="radio" name={name} value={o.v} checked={value === o.v} disabled={disabled} onChange={() => onChange(o.v)} className="accent-amber-500" />
              {o.label}
            </span>
            {o.hint && <span className="mt-0.5 text-xs text-slate-500">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Nút ⚙️ trên thanh menu: mở popup chọn ngôn ngữ trang, giọng tiếng Anh, ngôn ngữ nghĩa và bản dịch */
export type LevelOption = { id: string; code: string; name: { vi: string; ja: string } };

export function SettingsButton({ ui, accent, explain, level, levels }: { ui: UiLang; accent: Accent; explain: Explain; level: string; levels: LevelOption[] }) {
  const t = useT();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const save = (fn: () => Promise<void>) =>
    start(async () => {
      await fn();
      router.refresh();
    });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-sm hover:bg-amber-100"
        title={t("Cài đặt", "設定", "Settings")}
        aria-label={t("Cài đặt", "設定", "Settings")}
      >
        <span>⚙️</span>
        <span className="hidden lg:inline">{t("Cài đặt", "設定", "Settings")}</span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
        className="m-auto w-[min(44rem,94vw)] rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/40"
      >
        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold">⚙️ {t("Cài đặt", "設定", "Settings")}</h2>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100" aria-label={t("Đóng", "閉じる", "Close")}>
              ✕
            </button>
          </div>
          <Group
            name="ui"
            title={`🖥️ ${t("Ngôn ngữ trang", "画面の言語", "Page language")}`}
            hint={t("Tiêu đề, menu, nút và thông báo của trang.", "タイトル、メニュー、ボタン、メッセージの言語です。", "Titles, menus, buttons and messages.")}
            value={ui}
            options={UI_LANGS}
            disabled={pending}
            onChange={(v) => save(() => saveMyUi(v))}
          />
          <Group
            name="accent"
            title={`🗣️ ${t("Giọng tiếng Anh", "英語の発音", "English accent")}`}
            hint={t("Từ, phiên âm và nút nghe ở phần học.", "単語、発音記号、音声ボタンに使います。", "Used for words, phonetics and listen buttons.")}
            value={accent}
            options={[
              { v: "both", label: "🇬🇧 UK + 🇺🇸 US", hint: t("Hiện cả hai, Anh-Anh trước", "両方（イギリス英語が先）", "Both, British first") },
              { v: "uk", label: "🇬🇧 UK", hint: t("Chỉ Anh-Anh", "イギリス英語のみ", "British only") },
              { v: "us", label: "🇺🇸 US", hint: t("Chỉ Anh-Mỹ", "アメリカ英語のみ", "American only") },
            ]}
            disabled={pending}
            onChange={(v) => save(() => saveMyAccent(v))}
          />
          <Group
            name="explain"
            title={`🌐 ${t("Nghĩa và bản dịch", "意味と訳", "Meanings and translations")}`}
            hint={t("Nghĩa của từ, bản dịch câu ví dụ, giải thích ngữ pháp và phát âm.", "単語の意味、例文の訳、文法や発音の説明の言語です。", "Word meanings, example translations, grammar and pronunciation notes.")}
            value={explain}
            options={[
              { v: "both", label: "Tiếng Việt + 日本語" },
              { v: "vi", label: "Tiếng Việt" },
              { v: "ja", label: "日本語" },
            ]}
            disabled={pending}
            onChange={(v) => save(() => saveMyExplain(v))}
          />
          {levels.length > 0 && (
            <Group
              name="level"
              title={`🎯 ${t("Cấp độ hiện tại", "今のレベル", "Current level")}`}
              hint={t(
                "Nhiệm vụ 5 phút mỗi ngày lấy từ mới, câu ngữ pháp và câu nghe theo cấp này. Từ đến hạn ôn thì luôn được ôn trước.",
                "「毎日5分」のミッションは、このレベルの新しい単語・文法・リスニングから出題します。復習の時期が来た単語はいつも先に出ます。",
                "Your 5-minute daily mission takes new words, grammar and listening from this level. Words due for review always come first.",
              )}
              value={level}
              options={levels.map((l) => ({ v: l.id, label: l.code, hint: explain === "ja" ? l.name.ja : l.name.vi }))}
              disabled={pending}
              onChange={(v) => save(() => saveMyLevel(v))}
            />
          )}
          {pending && <p className="text-sm text-slate-500">{t("Đang lưu…", "保存中…", "Saving…")}</p>}
        </div>
      </dialog>
    </>
  );
}
