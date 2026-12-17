import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterArt, CHARACTER_INFO } from "@/components/kids/character-art";
import { defaultPhrases } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getCharacters } from "@/lib/kid-characters";
import { CHARACTER_IDS, type CharacterId } from "@/lib/kid-settings";
import { VOICES } from "@/lib/kid-voices.mjs";
import { listGoogleVoices, missingAudio, ttsConfigured } from "@/lib/tts-server";
import { previewVoice, saveVoice } from "../actions";
import { CharacterAudioButton, PhrasesForm, ResetButton, VoiceForm } from "../forms";

const LANG_NAME = { en: "tiếng Anh", vi: "tiếng Việt", ja: "tiếng Nhật" } as const;

export default async function CharacterPage({ params }: PageProps<"/admin/characters/[id]">) {
  await requireUser(["admin"]);
  const { id } = await params;
  if (!CHARACTER_IDS.includes(id as CharacterId)) notFound();
  const c = id as CharacterId;
  const info = CHARACTER_INFO[c];
  const ch = getCharacters()[c];
  const def = VOICES[c];
  const voices = await listGoogleVoices(ch.voice.languageCode).catch(() => []);
  const missing = missingAudio(c).length;
  const pick = ({ voice, pitch, speakingRate, playbackRate }: typeof def) => ({ voice, pitch, speakingRate, playbackRate });
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <CharacterArt id={c} className="h-24 w-20 shrink-0" />
        <div>
          <Link href="/admin/characters" className="text-sm text-slate-500 hover:underline">
            ← Nhân vật
          </Link>
          <h1 className="text-3xl font-extrabold">{info.name}</h1>
          <p className="text-sm text-slate-500">Nói {LANG_NAME[info.lang]}</p>
        </div>
      </div>

      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">🎙️ Giọng</h2>
          <ResetButton id={c} part="voice" label="Dùng lại giọng mặc định" />
        </div>
        <VoiceForm id={c} lang={ch.voice.languageCode} current={pick(ch.voice)} defaults={pick(def)} save={saveVoice} preview={previewVoice} voices={voices} sample={ch.phrases.hello || ch.phrases.great.replace(/\{name\}/gi, "") || ""} />
        <p className="text-sm">
          {missing ? <b className="text-amber-700">Còn {missing} câu chưa có giọng AI (đang dùng giọng của máy).</b> : <b className="text-emerald-700">Mọi câu đã có giọng AI.</b>}
        </p>
        {missing > 0 && ttsConfigured() && <CharacterAudioButton id={c} />}
      </section>

      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">💬 Câu thoại</h2>
          <ResetButton id={c} part="phrases" label="Dùng lại câu thoại mặc định" />
        </div>
        <p className="text-sm text-slate-500">
          Viết bằng {LANG_NAME[info.lang]}. Để trống thì {info.name} không nói và không chuyển động ở chỗ đó. {"{name}"} là chỗ điền tên đồ vật.
        </p>
        <PhrasesForm id={c} lang={info.lang} current={ch.phrases} defaults={defaultPhrases(c)} />
      </section>
    </div>
  );
}
