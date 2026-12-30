"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { IPA_KIND_LABEL, type IpaKind, type IpaPair, type IpaSound, type VocabWord } from "@/content/vocab";
import { generateWordAudio, resetVocabVoice, saveIpa, saveLevel, savePairs, saveTopic, saveWord, type VocabFormState } from "./actions";
import { useT } from "@/components/ui-lang";

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";

function Status({ state }: { state: { error?: string; ok?: string } | null }) {
  if (state?.error) return <p className="text-rose-600" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-emerald-600" role="status">{state.ok}</p>;
  return null;
}

function Field({ name, label, v, required, lang, hint, area, mono }: { name: string; label: string; v: Record<string, string>; required?: boolean; lang?: string; hint?: string; area?: number; mono?: boolean }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      {area ? (
        <textarea name={name} lang={lang} rows={area} required={required} defaultValue={v[name] ?? ""} className={`${input} font-normal ${mono ? "font-mono" : ""}`} />
      ) : (
        <input name={name} lang={lang} required={required} defaultValue={v[name] ?? ""} className={`${input} font-normal ${mono ? "font-mono" : ""}`} />
      )}
      {hint && <span className="block text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

function Hidden({ v, label }: { v: Record<string, string>; label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="hidden" defaultChecked={v.hidden === "on"} className="h-5 w-5 accent-amber-500" />
      {label}
    </label>
  );
}

function Submit({ pending, isNew, addLabel }: { pending: boolean; isNew: boolean; addLabel: string }) {
  const t = useT();
  return (
    <button disabled={pending} className={`btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50 ${isNew ? "" : "save-own"}`}>
      {pending ? t("Đang lưu…", "保存中…", "Saving…") : isNew ? addLabel : t("Lưu", "保存", "Save")}
    </button>
  );
}

const on = (b?: boolean): Record<string, string> => (b ? { hidden: "on" } : {});

export function LevelForm({ level }: { level?: { id: string; code: string; name: { vi: string; ja: string }; hidden?: boolean } }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveLevel, null);
  const v: Record<string, string> = { ...(level && { code: level.code, name_vi: level.name.vi, name_ja: level.name.ja, ...on(level.hidden) }), ...state?.values };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(level && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {level && <input type="hidden" name="id" value={level.id} />}
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr_1fr]">
        <Field name="code" label={t("Tên (A1, B2…)", "名前（A1、B2…）", "Name (A1, B2…)")} v={v} required />
        <Field name="name_vi" label={t("Mô tả tiếng Việt", "説明（ベトナム語）", "Description (Vietnamese)")} v={v} lang="vi" />
        <Field name="name_ja" label={t("Mô tả tiếng Nhật", "説明（日本語）", "Description (Japanese)")} v={v} lang="ja" />
      </div>
      <Hidden v={v} label={t("Ẩn cấp độ này", "このレベルを非表示", "Hide this level")} />
      <Status state={state} />
      <Submit pending={pending} isNew={!level} addLabel={t("Thêm cấp độ", "レベルを追加", "Add level")} />
    </form>
  );
}

export function TopicForm({ levelId, levels, topic }: { levelId: string; levels: { id: string; code: string }[]; topic?: { id: string; title: { en: string; vi: string; ja: string }; emoji: string; hidden?: boolean } }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveTopic, null);
  const v: Record<string, string> = { levelId, ...(topic && { title_en: topic.title.en, title_vi: topic.title.vi, title_ja: topic.title.ja, emoji: topic.emoji, ...on(topic.hidden) }), ...state?.values };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(topic && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {topic && <input type="hidden" name="id" value={topic.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field name="title_en" label={t("Tên tiếng Anh", "英語名", "English name")} v={v} required lang="en" />
        <Field name="title_vi" label={t("Tên tiếng Việt", "ベトナム語名", "Vietnamese name")} v={v} required lang="vi" />
        <Field name="title_ja" label={t("Tên tiếng Nhật", "日本語名", "Japanese name")} v={v} lang="ja" />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-bold">
          Emoji
          <input name="emoji" defaultValue={v.emoji ?? ""} className={`${input} max-w-24 text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          {t("Cấp độ", "レベル", "Level")}
          <select name="levelId" defaultValue={v.levelId} className={input}>
            {levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Hidden v={v} label={t("Ẩn chủ đề này", "このトピックを非表示", "Hide this topic")} />
      <Status state={state} />
      <Submit pending={pending} isNew={!topic} addLabel={t("Thêm chủ đề", "トピックを追加", "Add topic")} />
    </form>
  );
}

export function WordForm({ topicId, word }: { topicId: string; word?: VocabWord }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveWord, null);
  // thêm từ xong thì xóa form để nhập từ tiếp theo
  const keep = state?.error ? state.values : undefined;
  const v: Record<string, string> = {
    ...(word && {
      en: word.en,
      ipa: word.ipa ?? "",
      enUk: word.enUk ?? "",
      ipaUk: word.ipaUk ?? "",
      pos: word.pos ?? "",
      vi: word.vi,
      ja: word.ja,
      emoji: word.emoji ?? "",
      example: word.example ?? "",
      exampleVi: word.exampleVi ?? "",
      exampleJa: word.exampleJa ?? "",
      ...on(word.hidden),
    }),
    ...(word ? state?.values : keep),
  };
  return (
    <form action={action} key={JSON.stringify(state ?? null)} {...(word && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {word && <input type="hidden" name="id" value={word.id} />}
      <input type="hidden" name="topicId" value={topicId} />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_7rem_5rem]">
        <Field name="en" label={t("Từ / cụm từ tiếng Anh", "英単語・フレーズ", "English word / phrase")} v={v} required lang="en" />
        <Field name="ipa" label={t("🇺🇸 Phiên âm Anh-Mỹ", "🇺🇸 アメリカ英語の発音記号", "🇺🇸 American IPA")} v={v} mono hint={t("ví dụ: ˈæpəl (không cần / /)", "例：ˈæpəl（/ / は不要）", "e.g. ˈæpəl (no / / needed)")} />
        <Field name="pos" label={t("Loại từ", "品詞", "Part of speech")} v={v} hint="n, v, adj, phr v…" />
        <label className="block text-sm font-bold">
          Emoji
          <input name="emoji" defaultValue={v.emoji ?? ""} className={`${input} text-xl`} />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="enUk" label={t("🇬🇧 Từ Anh-Anh (nếu khác)", "🇬🇧 イギリス英語の語（違う場合）", "🇬🇧 British word (if different)")} v={v} lang="en-GB" hint={t("ví dụ: flat cho apartment, colour cho color. Để trống nếu giống.", "例：apartment → flat、color → colour。同じなら空欄。", "e.g. flat for apartment, colour for color. Leave blank if the same.")} />
        <Field name="ipaUk" label={t("🇬🇧 Phiên âm Anh-Anh", "🇬🇧 イギリス英語の発音記号", "🇬🇧 British IPA")} v={v} mono hint={t("ví dụ: hɒt. Để trống thì dùng phiên âm Anh-Mỹ.", "例：hɒt。空欄ならアメリカ英語の発音記号を使います。", "e.g. hɒt. Leave blank to use the American IPA.")} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="vi" label={t("Nghĩa tiếng Việt", "意味（ベトナム語）", "Meaning (Vietnamese)")} v={v} lang="vi" />
        <Field name="ja" label={t("Nghĩa tiếng Nhật", "意味（日本語）", "Meaning (Japanese)")} v={v} lang="ja" />
      </div>
      <Field name="example" label={t("Câu ví dụ", "例文", "Example sentence")} v={v} lang="en" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="exampleVi" label={t("Dịch câu ví dụ (Việt)", "例文の訳（ベトナム語）", "Example translation (Vietnamese)")} v={v} lang="vi" />
        <Field name="exampleJa" label={t("Dịch câu ví dụ (Nhật)", "例文の訳（日本語）", "Example translation (Japanese)")} v={v} lang="ja" />
      </div>
      <Hidden v={v} label={t("Ẩn từ này", "この単語を非表示", "Hide this word")} />
      <Status state={state} />
      <Submit pending={pending} isNew={!word} addLabel={t("Thêm từ", "単語を追加", "Add word")} />
    </form>
  );
}

export function IpaForm({ sound }: { sound?: IpaSound }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveIpa, null);
  const v: Record<string, string> = {
    kind: "vowel",
    ...(sound && {
      symbol: sound.symbol,
      symbolUk: sound.symbolUk ?? "",
      accent: sound.accent ?? "",
      kind: sound.kind,
      howtoVi: sound.howtoVi ?? "",
      howtoJa: sound.howtoJa ?? "",
      noteVi: sound.noteVi ?? "",
      noteJa: sound.noteJa ?? "",
      examples: sound.examples.map((e) => `${e.en} /${e.ipa}/${e.ipaUk && e.ipaUk !== e.ipa ? ` /${e.ipaUk}/` : ""}`).join("\n"),
      ...on(sound.hidden),
    }),
    ...state?.values,
  };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(sound && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {sound && <input type="hidden" name="id" value={sound.id} />}
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-bold">
          {t("Ký hiệu", "記号", "Symbol")}
          <input name="symbol" required defaultValue={v.symbol ?? ""} className={`${input} max-w-28 font-mono text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          {t("🇬🇧 Ký hiệu Anh-Anh", "🇬🇧 イギリス英語の記号", "🇬🇧 British symbol")}
          <input name="symbolUk" defaultValue={v.symbolUk ?? ""} placeholder={t("nếu khác", "違う場合", "if different")} className={`${input} max-w-28 font-mono text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          {t("Dùng cho", "対象", "Used for")}
          <select name="accent" defaultValue={v.accent ?? ""} className={input}>
            <option value="">{t("Cả hai giọng", "両方の発音", "Both accents")}</option>
            <option value="uk">{t("Chỉ Anh-Anh", "イギリス英語のみ", "British only")}</option>
            <option value="us">{t("Chỉ Anh-Mỹ", "アメリカ英語のみ", "American only")}</option>
          </select>
        </label>
        <label className="block text-sm font-bold">
          {t("Nhóm", "グループ", "Group")}
          <select name="kind" defaultValue={v.kind} className={input}>
            {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => (
              <option key={k} value={k}>
                {t(IPA_KIND_LABEL[k].vi, IPA_KIND_LABEL[k].ja, IPA_KIND_LABEL[k].en)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="howtoVi" label={t("Cách phát âm (tiếng Việt)", "発音のしかた（ベトナム語）", "How to pronounce (Vietnamese)")} v={v} lang="vi" area={4} />
        <Field name="howtoJa" label={t("Cách phát âm (tiếng Nhật)", "発音のしかた（日本語）", "How to pronounce (Japanese)")} v={v} lang="ja" area={4} />
        <Field name="noteVi" label={t("Lỗi hay gặp của người Việt", "ベトナム人によくある間違い", "Common mistakes for Vietnamese speakers")} v={v} lang="vi" area={3} />
        <Field name="noteJa" label={t("日本人によくある間違い", "日本人によくある間違い", "Common mistakes for Japanese speakers")} v={v} lang="ja" area={3} />
      </div>
      <Field name="examples" label={t("Từ ví dụ (mỗi dòng: từ /phiên âm Mỹ/ /phiên âm Anh/, phần Anh không bắt buộc)", "例の単語（1行に1つ：単語 /米音/ /英音/、英音は任意）", "Example words (one per line: word /US IPA/ /UK IPA/, UK part optional)")} v={v} area={4} mono />
      <Hidden v={v} label={t("Ẩn âm này", "この音を非表示", "Hide this sound")} />
      <Status state={state} />
      <Submit pending={pending} isNew={!sound} addLabel={t("Thêm âm", "音を追加", "Add sound")} />
    </form>
  );
}

export function PairsForm({ pairs }: { pairs: IpaPair[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(savePairs, null);
  const text = state?.values?.pairs ?? pairs.map((p) => `${p.hidden ? "# " : ""}${p.a} /${p.aIpa}/ | ${p.b} /${p.bIpa}/ | ${p.sounds}`).join("\n");
  return (
    <form action={action} key={JSON.stringify(state ?? null)} data-save="" data-pending={pending} className="space-y-3">
      <p className="text-xs text-slate-500">
        {t("Mỗi dòng một cặp:", "1行に1ペア：", "One pair per line:")} <code className="font-mono">ship /ʃɪp/ | sheep /ʃip/ | ɪ / i</code>.{" "}
        {t(
          "Phần cuối là hai âm được so sánh (dùng để hiện cặp ở trang của âm đó). Thêm # ở đầu dòng để ẩn.",
          "最後の部分は比べる2つの音です（その音のページにペアを表示するために使います）。行頭に # を付けると非表示になります。",
          "The last part is the two sounds compared (used to show the pair on that sound’s page). Start a line with # to hide it.",
        )}
      </p>
      <textarea name="pairs" rows={12} defaultValue={text} className={`${input} font-mono text-sm`} />
      <Status state={state} />
      <Submit pending={pending} isNew={false} addLabel="" />
    </form>
  );
}

/** Tạo giọng AI còn thiếu: gọi lặp lại từng đợt đến khi đủ */
export function WordAudioButton({ missing }: { missing: number }) {
  const t = useT();
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [state, setState] = useState<{ ok?: string; error?: string } | null>(null);
  async function run() {
    setRunning(true);
    setState(null);
    let total = 0;
    try {
      for (let i = 0; i < 100; i++) {
        const r = await generateWordAudio();
        total += r.created;
        if (r.error) {
          setState({ error: (total ? t(`Đã tạo ${total} câu. `, `${total} 文作成しました。`, `Made ${total} lines. `) : "") + r.error });
          break;
        }
        setState({ ok: t(`Đã tạo ${total} câu`, `${total} 文作成`, `Made ${total} lines`) + (r.missing ? t(`, còn ${r.missing}…`, `、残り ${r.missing}…`, `, ${r.missing} left…`) : ".") });
        if (!r.missing || !r.created) break;
      }
    } finally {
      setRunning(false);
      router.refresh();
    }
  }
  return (
    <div className="space-y-2">
      <button type="button" disabled={running} onClick={run} className="btn bg-sky-400 px-4 py-2 text-base text-white hover:bg-sky-500 disabled:opacity-50">
        {running ? t("Đang tạo giọng AI…", "AI 音声を作成中…", "Making AI voices…") : t(`🎙️ Tạo giọng AI còn thiếu (${missing} câu)`, `🎙️ 足りない AI 音声を作成（${missing} 文）`, `🎙️ Make missing AI voices (${missing} lines)`)}
      </button>
      <Status state={state} />
    </div>
  );
}

export function ResetVoiceButton({ variety, who = "f" }: { variety: "uk" | "us"; who?: "f" | "m" }) {
  const t = useT();
  return (
    <form
      action={resetVocabVoice}
      onSubmit={(e) => {
        if (!confirm(t("Dùng lại giọng mặc định?", "既定の声に戻しますか？", "Reset to the default voice?"))) e.preventDefault();
      }}
    >
      <input type="hidden" name="variety" value={variety} />
      <input type="hidden" name="who" value={who} />
      <button className="text-sm text-slate-500 underline hover:text-slate-700">{t("↩️ Dùng lại giọng mặc định", "↩️ 既定の声に戻す", "↩️ Reset to default voice")}</button>
    </form>
  );
}

export type { VocabFormState };
