"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { IPA_KIND_LABEL, type IpaKind, type IpaPair, type IpaSound, type VocabWord } from "@/content/vocab";
import { generateWordAudio, resetVocabVoice, saveIpa, saveLevel, savePairs, saveTopic, saveWord, type VocabFormState } from "./actions";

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
  return (
    <button disabled={pending} className={`btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50 ${isNew ? "" : "save-own"}`}>
      {pending ? "Đang lưu…" : isNew ? addLabel : "Lưu"}
    </button>
  );
}

const on = (b?: boolean): Record<string, string> => (b ? { hidden: "on" } : {});

export function LevelForm({ level }: { level?: { id: string; code: string; name: { vi: string; ja: string }; hidden?: boolean } }) {
  const [state, action, pending] = useActionState(saveLevel, null);
  const v: Record<string, string> = { ...(level && { code: level.code, name_vi: level.name.vi, name_ja: level.name.ja, ...on(level.hidden) }), ...state?.values };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(level && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {level && <input type="hidden" name="id" value={level.id} />}
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr_1fr]">
        <Field name="code" label="Tên (A1, B2…)" v={v} required />
        <Field name="name_vi" label="Mô tả tiếng Việt" v={v} lang="vi" />
        <Field name="name_ja" label="Mô tả tiếng Nhật" v={v} lang="ja" />
      </div>
      <Hidden v={v} label="Ẩn cấp độ này" />
      <Status state={state} />
      <Submit pending={pending} isNew={!level} addLabel="Thêm cấp độ" />
    </form>
  );
}

export function TopicForm({ levelId, levels, topic }: { levelId: string; levels: { id: string; code: string }[]; topic?: { id: string; title: { en: string; vi: string; ja: string }; emoji: string; hidden?: boolean } }) {
  const [state, action, pending] = useActionState(saveTopic, null);
  const v: Record<string, string> = { levelId, ...(topic && { title_en: topic.title.en, title_vi: topic.title.vi, title_ja: topic.title.ja, emoji: topic.emoji, ...on(topic.hidden) }), ...state?.values };
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} {...(topic && { "data-save": "" })} data-pending={pending} className="space-y-3">
      {topic && <input type="hidden" name="id" value={topic.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field name="title_en" label="Tên tiếng Anh" v={v} required lang="en" />
        <Field name="title_vi" label="Tên tiếng Việt" v={v} required lang="vi" />
        <Field name="title_ja" label="Tên tiếng Nhật" v={v} lang="ja" />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-bold">
          Emoji
          <input name="emoji" defaultValue={v.emoji ?? ""} className={`${input} max-w-24 text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          Cấp độ
          <select name="levelId" defaultValue={v.levelId} className={input}>
            {levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Hidden v={v} label="Ẩn chủ đề này" />
      <Status state={state} />
      <Submit pending={pending} isNew={!topic} addLabel="Thêm chủ đề" />
    </form>
  );
}

export function WordForm({ topicId, word }: { topicId: string; word?: VocabWord }) {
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
        <Field name="en" label="Từ / cụm từ tiếng Anh" v={v} required lang="en" />
        <Field name="ipa" label="🇺🇸 Phiên âm Anh-Mỹ" v={v} mono hint="ví dụ: ˈæpəl (không cần / /)" />
        <Field name="pos" label="Loại từ" v={v} hint="n, v, adj, phr v…" />
        <label className="block text-sm font-bold">
          Emoji
          <input name="emoji" defaultValue={v.emoji ?? ""} className={`${input} text-xl`} />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="enUk" label="🇬🇧 Từ Anh-Anh (nếu khác)" v={v} lang="en-GB" hint="ví dụ: flat cho apartment, colour cho color. Để trống nếu giống." />
        <Field name="ipaUk" label="🇬🇧 Phiên âm Anh-Anh" v={v} mono hint="ví dụ: hɒt. Để trống thì dùng phiên âm Anh-Mỹ." />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="vi" label="Nghĩa tiếng Việt" v={v} lang="vi" />
        <Field name="ja" label="Nghĩa tiếng Nhật" v={v} lang="ja" />
      </div>
      <Field name="example" label="Câu ví dụ" v={v} lang="en" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="exampleVi" label="Dịch câu ví dụ (Việt)" v={v} lang="vi" />
        <Field name="exampleJa" label="Dịch câu ví dụ (Nhật)" v={v} lang="ja" />
      </div>
      <Hidden v={v} label="Ẩn từ này" />
      <Status state={state} />
      <Submit pending={pending} isNew={!word} addLabel="Thêm từ" />
    </form>
  );
}

export function IpaForm({ sound }: { sound?: IpaSound }) {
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
          Ký hiệu
          <input name="symbol" required defaultValue={v.symbol ?? ""} className={`${input} max-w-28 font-mono text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          🇬🇧 Ký hiệu Anh-Anh
          <input name="symbolUk" defaultValue={v.symbolUk ?? ""} placeholder="nếu khác" className={`${input} max-w-28 font-mono text-2xl`} />
        </label>
        <label className="block text-sm font-bold">
          Dùng cho
          <select name="accent" defaultValue={v.accent ?? ""} className={input}>
            <option value="">Cả hai giọng</option>
            <option value="uk">Chỉ Anh-Anh</option>
            <option value="us">Chỉ Anh-Mỹ</option>
          </select>
        </label>
        <label className="block text-sm font-bold">
          Nhóm
          <select name="kind" defaultValue={v.kind} className={input}>
            {(Object.keys(IPA_KIND_LABEL) as IpaKind[]).map((k) => (
              <option key={k} value={k}>
                {IPA_KIND_LABEL[k].vi}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="howtoVi" label="Cách phát âm (tiếng Việt)" v={v} lang="vi" area={4} />
        <Field name="howtoJa" label="Cách phát âm (tiếng Nhật)" v={v} lang="ja" area={4} />
        <Field name="noteVi" label="Lỗi hay gặp của người Việt" v={v} lang="vi" area={3} />
        <Field name="noteJa" label="日本人によくある間違い" v={v} lang="ja" area={3} />
      </div>
      <Field name="examples" label="Từ ví dụ (mỗi dòng: từ /phiên âm Mỹ/ /phiên âm Anh/, phần Anh không bắt buộc)" v={v} area={4} mono />
      <Hidden v={v} label="Ẩn âm này" />
      <Status state={state} />
      <Submit pending={pending} isNew={!sound} addLabel="Thêm âm" />
    </form>
  );
}

export function PairsForm({ pairs }: { pairs: IpaPair[] }) {
  const [state, action, pending] = useActionState(savePairs, null);
  const text = state?.values?.pairs ?? pairs.map((p) => `${p.hidden ? "# " : ""}${p.a} /${p.aIpa}/ | ${p.b} /${p.bIpa}/ | ${p.sounds}`).join("\n");
  return (
    <form action={action} key={JSON.stringify(state ?? null)} data-save="" data-pending={pending} className="space-y-3">
      <p className="text-xs text-slate-500">
        Mỗi dòng một cặp: <code className="font-mono">ship /ʃɪp/ | sheep /ʃip/ | ɪ / i</code>. Phần cuối là hai âm được so sánh (dùng để hiện cặp ở trang của âm đó). Thêm # ở đầu dòng để ẩn.
      </p>
      <textarea name="pairs" rows={12} defaultValue={text} className={`${input} font-mono text-sm`} />
      <Status state={state} />
      <Submit pending={pending} isNew={false} addLabel="" />
    </form>
  );
}

/** Tạo giọng AI còn thiếu: gọi lặp lại từng đợt đến khi đủ */
export function WordAudioButton({ missing }: { missing: number }) {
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
          setState({ error: (total ? `Đã tạo ${total} câu. ` : "") + r.error });
          break;
        }
        setState({ ok: `Đã tạo ${total} câu${r.missing ? `, còn ${r.missing}…` : "."}` });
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
        {running ? "Đang tạo giọng AI…" : `🎙️ Tạo giọng AI còn thiếu (${missing} câu)`}
      </button>
      <Status state={state} />
    </div>
  );
}

export function ResetVoiceButton({ variety }: { variety: "uk" | "us" }) {
  return (
    <form
      action={resetVocabVoice}
      onSubmit={(e) => {
        if (!confirm("Dùng lại giọng mặc định?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="variety" value={variety} />
      <button className="text-sm text-slate-500 underline hover:text-slate-700">↩️ Dùng lại giọng mặc định</button>
    </form>
  );
}

export type { VocabFormState };
