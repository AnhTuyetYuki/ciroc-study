"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState, useTransition } from "react";
import { PHRASE_KEYS, PHRASE_LABELS, type CharacterPhrases, type PhraseKey } from "@/content/kids";
import { generateCharacterAudio, resetPart, savePhrases, type CharFormState } from "./actions";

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
  note = "Đổi giọng, cao độ hoặc tốc độ đọc thì mọi câu của bạn này phải tạo lại file giọng AI (khoảng 340 câu). Chỉ đổi độ trẻ thì không cần tạo lại.",
  rateLabel = "Độ trẻ khi phát",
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
        a.play().catch(() => setPreview({ error: "Trình duyệt không phát được âm thanh." }));
      }
    });
  }

  return (
    <form ref={form} action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <label className="block text-sm font-bold">
        Giọng Google ({lang})
        <select name="voice" defaultValue={v.voice} className={input}>
          {list.map((x) => (
            <option key={x.name} value={x.name}>
              {x.name}
              {x.gender ? ` (${x.gender === "FEMALE" ? "nữ" : x.gender === "MALE" ? "nam" : x.gender})` : ""}
              {x.name === defaults.voice ? " — mặc định" : ""}
            </option>
          ))}
        </select>
        {voices.length === 0 && <span className="text-xs font-normal text-slate-500">Không lấy được danh sách giọng (chưa có GOOGLE_TTS_KEY hoặc lỗi mạng). Vẫn lưu được giọng đang có.</span>}
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-bold">
          Cao độ khi tạo (-20 → 20)
          <input name="pitch" type="number" step="1" min="-20" max="20" defaultValue={v.pitch} className={input} />
          <span className="text-xs font-normal text-slate-500">Giọng Chirp3-HD không đổi cao độ được, để 0.</span>
        </label>
        <label className="block text-sm font-bold">
          Tốc độ đọc (0.5 → 1.5)
          <input name="speakingRate" type="number" step="0.05" min="0.5" max="1.5" defaultValue={v.speakingRate} className={input} />
        </label>
        <label className="block text-sm font-bold">
          {rateLabel}: {rate.toFixed(2)}
          <input name="playbackRate" type="range" step="0.05" min="0.8" max="1.5" defaultValue={v.playbackRate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>
      </div>
      <label className="block text-sm font-bold">
        Câu nghe thử
        <input name="sample" defaultValue={sample} className={input} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={listen} disabled={listening} className="btn bg-sky-400 px-4 py-2 text-base text-white hover:bg-sky-500 disabled:opacity-50">
          {listening ? "Đang tạo…" : "▶️ Nghe thử"}
        </button>
        <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
          {pending ? "Đang lưu và tạo giọng…" : "Lưu giọng"}
        </button>
      </div>
      <Status state={previewState} />
      <Status state={state} />
      <p className="text-xs text-slate-500">{note}</p>
    </form>
  );
}

export function PhrasesForm({ id, lang, current, defaults }: { id: string; lang: string; current: CharacterPhrases; defaults: CharacterPhrases }) {
  const [state, action, pending] = useActionState(savePhrases, null);
  const v = { ...current, ...state?.values } as Record<PhraseKey, string>;
  return (
    <form action={action} key={JSON.stringify(state?.values ?? null)} data-save="" data-pending={pending} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 md:grid-cols-2">
      {PHRASE_KEYS.map((k) => (
        <label key={k} className="block text-sm font-bold">
          {PHRASE_LABELS[k]}
          <input name={k} lang={lang} defaultValue={v[k]} placeholder="(để trống: không nói, không chuyển động)" className={input} />
          {defaults[k] && defaults[k] !== v[k] && <span className="text-xs font-normal text-slate-500">Mặc định: {defaults[k]}</span>}
        </label>
      ))}
      </div>
      <Status state={state} />
      <button disabled={pending} className="save-own btn bg-amber-400 px-4 py-2 text-base text-white hover:bg-amber-500 disabled:opacity-50">
        {pending ? "Đang lưu…" : "Lưu câu thoại"}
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
        {pending ? "Đang tạo giọng AI…" : "🎙️ Tạo giọng AI còn thiếu"}
      </button>
      <Status state={state} />
    </div>
  );
}
