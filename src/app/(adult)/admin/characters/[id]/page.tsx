import { notFound } from "next/navigation";
import { CharacterArt, CHARACTER_INFO } from "@/components/kids/character-art";
import { defaultPhrases } from "@/content/kids";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { getCharacters } from "@/lib/kid-characters";
import { CHARACTER_IDS, type CharacterId } from "@/lib/kid-settings";
import { VOICES } from "@/lib/kid-voices.mjs";
import { listGoogleVoices, missingAudio, ttsConfigured } from "@/lib/tts-server";
import { previewVoice, saveVoice } from "../actions";
import { CharacterAudioButton, PhrasesForm, ResetButton, VoiceForm } from "../forms";
import { getT } from "@/lib/i18n-server";

const LANG_NAME = {
  en: ["tiếng Anh", "英語", "English"],
  vi: ["tiếng Việt", "ベトナム語", "Vietnamese"],
  ja: ["tiếng Nhật", "日本語", "Japanese"],
  uk: ["tiếng Anh-Anh", "イギリス英語", "British English"],
  us: ["tiếng Anh-Mỹ", "アメリカ英語", "American English"],
} as const;
const langName = (c: string, l: "en" | "vi" | "ja") => LANG_NAME[c === "lily" ? "uk" : c === "kevin" ? "us" : l];

export default async function CharacterPage({ params }: PageProps<"/admin/characters/[id]">) {
  await requireUser(["admin"]);
  const t = await getT();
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
    <div>
      <PageHead
        back={{ href: "/admin/characters", label: t("Nhân vật", "キャラクター", "Characters") }}
        title={
          <span className="flex items-center gap-2">
            <CharacterArt id={c} className="h-10 w-8 shrink-0" /> {info.name}
          </span>
        }
        sub={t(`Nói ${langName(c, info.lang)[0]}`, `${langName(c, info.lang)[1]}を話します`, `Speaks ${langName(c, info.lang)[2]}`)}
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{t("🎙️ Giọng", "🎙️ 声", "🎙️ Voice")}</h2>
          <ResetButton id={c} part="voice" label={t("Dùng lại giọng mặc định", "既定の声に戻す", "Reset to default voice")} />
        </div>
        <VoiceForm id={c} lang={ch.voice.languageCode} current={pick(ch.voice)} defaults={pick(def)} save={saveVoice} preview={previewVoice} voices={voices} sample={ch.phrases.hello || ch.phrases.great.replace(/\{name\}/gi, "") || ""} />
        <p className="text-sm">
          {missing ? <b className="text-amber-700">{t(`Còn ${missing} câu chưa có giọng AI (đang dùng giọng của máy).`, `AI 音声のない文が ${missing} 文あります（端末の音声を使用中）。`, `${missing} lines have no AI voice yet (using the device voice).`)}</b> : <b className="text-emerald-700">{t("Mọi câu đã có giọng AI.", "すべての文に AI 音声があります。", "Every line has an AI voice.")}</b>}
        </p>
        {missing > 0 && ttsConfigured() && <CharacterAudioButton id={c} />}
      </section>

      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{t("💬 Câu thoại", "💬 セリフ", "💬 Lines")}</h2>
          <ResetButton id={c} part="phrases" label={t("Dùng lại câu thoại mặc định", "既定のセリフに戻す", "Reset to default lines")} />
        </div>
        <p className="text-sm text-slate-500">
          {t(
            `Viết bằng ${langName(c, info.lang)[0]}. Để trống thì ${info.name} không nói và không chuyển động ở chỗ đó. {name} là chỗ điền tên đồ vật.`,
            `${langName(c, info.lang)[1]}で書きます。空欄のところでは ${info.name} は話さず動きません。{name} にはものの名前が入ります。`,
            `Write in ${langName(c, info.lang)[2]}. Where a line is blank, ${info.name} neither speaks nor moves. {name} is replaced by the object’s name.`,
          )}
        </p>
        <PhrasesForm id={c} lang={info.lang} current={ch.phrases} defaults={defaultPhrases(c)} />
      </section>
      </div>
      <SaveBar back={{ href: "/admin/characters", label: t("Nhân vật", "キャラクター", "Characters") }} />
    </div>
  );
}
