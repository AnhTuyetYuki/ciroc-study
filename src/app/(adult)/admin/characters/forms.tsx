"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState, useTransition } from "react";
import { PHRASE_KEYS, PHRASE_LABELS, type CharacterPhrases, type PhraseKey } from "@/content/kids";
import { generateCharacterAudio, resetPart, savePhrases, type CharFormState } from "./actions";
import { useT } from "@/components/ui-lang";

const input = "w-full rounded-xl border-2 border-amber-200 px-3 py-2 outline-none focus:border-amber-400";

function Status({ state }: { state: { error?: string; ok?: string } | null }) {
  if (state?.error) return <p className="text-rose-600" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="text-emerald-600" role="status">{state.ok}</p>;
  return null;
}

export type VoiceValues = { voice: string; pitch: number; speakingRate: number; playbackRate: number };

export function VoiceForm({
  id,
  lang,
  current,
  defaults,
  voices,
  sample,
  save,
  preview,
  note,
  rateLabel,
}: {
  id: string;
  lang: string;
  current: VoiceValues;
  defaults: VoiceValues;
  voices: { name: string; gender: string }[];
  sample: string;
  save: (p: CharFormState, f: FormData) => Promise<CharFormState>;
  preview: (f: FormData) => Promise<{ audio?: string; error?: string }>;
  note?: string;
  rateLabel?: string;
}) {
  const t = useT();
  note ??= t(
    "Đổi giọng, cao độ hoặc tốc độ đọc thì mọi câu của bạn này phải tạo lại file giọng AI (khoảng 340 câu). Chỉ đổi độ trẻ thì không cần tạo lại.",
    "声・ピッチ・読む速さを変えると、このキャラクターの全文（約340文）の AI 音声を作り直す必要があります。若さだけなら作り直しは不要です。",
    "Changing the voice, pitch or speaking rate means remaking every AI voice file for this friend (about 340 lines). Changing only the youthfulness does not.",
  );
  rateLabel ??= t("Độ trẻ khi phát", "再生時の若さ", "Youthfulness on playback");
  const [state, action, pending] = useActionState(save, null);
  const v = { ...Object.fromEntries(Object.entries(current).map(([k, x]) => [k, String(x)])), ...state?.values } as Record<string, string>;
  const [rate, setRate] = useState(Number(v.playbackRate));
  const [previewState, setPreview] = useState<{ error?: string } | null>(null);
  const [listening, startListen] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const list = voices.some((x) => x.name === v.voice) ? voices : [{ name: v.voice, gender: "" }, ...voices];

  function listen() {
    if (!form.current) return;
    const fd = new FormData(form.current);
    startListen(async () => {
      const r = await preview(fd);
      setPreview(r.error ? { error: r.error } : null);
      if (r.audio) {
        const a = new Audio(`data:audio/mpeg;base64,${r.audio}`);
        a.preservesPitch = false;
        a.playbackRate = Number(fd.get("playbackRate")) || 1;
        a.play().catch(() => setPreview({ error: t("Trình duyệt không phát được âm thanh.", "ブラウザで音声を再生できません。", "The browser could not play the audio.") }));
      }
    });
  }

  return (
    <form ref={form} action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <label className="block text-sm font-bold">
        {t("Giọng Google", "Google の声", "Google voice")} ({lang})
        <select name="voice" defaultValue={v.voice} className={input}>
          {list.map((x) => (
            <option key={x.name} value={x.name}>
              {x.name}
              {x.gender ? ` (${x.gender === "FEMALE" ? t("nữ", "女性", "female") : x.gender === "MALE" ? t("nam", "男性", "male") : x.gender})` : ""}
              {x.name === defaults.voice ? ` — ${t("mặc định", "既定", "default")}` : ""}
            </option>
          ))}
        </select>
        {voices.length === 0 && <span className="text-xs font-normal text-slate-500">{t("Không lấy được danh sách giọng (chưa có GOOGLE_TTS_KEY hoặc lỗi mạng). Vẫn lưu được giọng đang có.", "声の一覧を取得できませんでした（GOOGLE_TTS_KEY がないか通信エラー）。現在の声のままなら保存できます。", "Could not load the voice list (no GOOGLE_TTS_KEY or a network error). You can still save the current voice.")}</span>}
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-bold">
          {t("Cao độ khi tạo", "作成時のピッチ", "Pitch when generating")} (-20 → 20)
          <input name="pitch" type="number" step="1" min="-20" max="20" defaultValue={v.pitch} className={input} />
          <span className="text-xs font-normal text-slate-500">{t("Giọng Chirp3-HD không đổi cao độ được, để 0.", "Chirp3-HD の声はピッチを変えられません。0 のままにしてください。", "Chirp3-HD voices can’t change pitch; leave it at 0.")}</span>
        </label>
        <label className="block text-sm font-bold">
          {t("Tốc độ đọc", "読む速さ", "Speaking rate")} (0.5 → 1.5)
          <input name="speakingRate" type="number" step="0.05" min="0.5" max="1.5" defaultValue={v.speakingRate} className={input} />
        </label>
        <label className="block text-sm font-bold">
          {rateLabel}: {rate.toFixed(2)}
          <input name="playbackRate" type="range" step="0.05" min="0.8" max="1.5" defaultValue={v.playbackRate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>
      </div>
      <label className="block text-sm font-bold">
        {t("Câu nghe thử", "試聴する文", "Preview sentence")}
        <input name="sample" defaultValue={sample} className={input} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={listen} disabled={listening} className="btn bg-sky-400 px-4 py-2 text-base text-white hover:bg-sky-500 disabled:opacity-50">
          {listening ? t("Đang tạo…", "作成中…", "Making…") : t("▶️ Nghe thử", "▶️ 試聴", "▶️ Preview")}
        </button>
        <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
          {pending ? t("Đang lưu và tạo giọng…", "保存して音声を作成中…", "Saving and making voices…") : t("Lưu giọng", "声を保存", "Save voice")}
        </button>
      </div>
      <Status state={previewState} />
      <Status state={state} />
      <p className="text-xs text-slate-500">{note}</p>
    </form>
  );
}

export function PhrasesForm({ id, lang, current, defaults }: { id: string; lang: string; current: CharacterPhrases; defaults: CharacterPhrases }) {
  const t = useT();
  const [state, action, pending] = useActionState(savePhrases, null);
  const v = { ...current, ...state?.values } as Record<PhraseKey, string>;
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 md:grid-cols-2">
      {PHRASE_KEYS.map((k) => (
        <label key={k} className="block text-sm font-bold">
          {t(...PHRASE_LABELS[k])}
          <input name={k} lang={lang} defaultValue={v[k]} placeholder={t("(để trống: không nói, không chuyển động)", "（空欄：話さない・動かない）", "(blank: no speech, no movement)")} className={input} />
          {defaults[k] && defaults[k] !== v[k] && <span className="text-xs font-normal text-slate-500">{t("Mặc định", "既定", "Default")}: {defaults[k]}</span>}
        </label>
      ))}
      </div>
      <Status state={state} />
      <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
        {pending ? t("Đang lưu…", "保存中…", "Saving…") : t("Lưu câu thoại", "セリフを保存", "Save lines")}
      </button>
    </form>
  );
}

export function ResetButton({ id, part, label }: { id: string; part: "voice" | "phrases"; label: string }) {
  return (
    <form
      action={resetPart}
      onSubmit={(e) => {
        if (!confirm(`${label}?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="part" value={part} />
      <button className="text-sm text-slate-500 underline hover:text-slate-700">↩️ {label}</button>
    </form>
  );
}

export function CharacterAudioButton({ id }: { id: string }) {
  const t = useT();
  const [state, setState] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setState(await generateCharacterAudio(id));
            router.refresh();
          })
        }
        className="btn bg-sky-400 px-4 py-2 text-base text-white hover:bg-sky-500 disabled:opacity-50"
      >
        {pending ? t("Đang tạo giọng AI…", "AI 音声を作成中…", "Making AI voices…") : t("🎙️ Tạo giọng AI còn thiếu", "🎙️ 足りない AI 音声を作成", "🎙️ Make missing AI voices")}
      </button>
      <Status state={state} />
    </div>
  );
}
