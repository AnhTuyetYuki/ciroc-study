import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { ADULT_VOICE, ADULT_VOICE_M, ADULT_VOICE_UK, ADULT_VOICE_UK_M } from "@/lib/kid-voices.mjs";
import { getAdultVoice, listGoogleVoices, missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listIpa, listLevels, listPairs } from "@/lib/vocab";
import { VoiceForm } from "../characters/forms";
import { previewVocabVoice, previewVocabVoiceUk, saveVocabVoice, saveVocabVoiceM, saveVocabVoiceUk, saveVocabVoiceUkM } from "./actions";
import { LevelForm, ResetVoiceButton, WordAudioButton } from "./forms";
import { VocabMove } from "./move-buttons";
import { getT } from "@/lib/i18n-server";

export default async function VocabAdmin() {
  await requireUser(["admin"]);
  const t = await getT();
  const levels = listLevels({ includeHidden: true });
  const missing = missingWordAudio().length;
  const voice = getAdultVoice("us");
  const voiceUk = getAdultVoice("uk");
  const voiceM = getAdultVoice("us", "m");
  const voiceUkM = getAdultVoice("uk", "m");
  const [voices, voicesUk] = await Promise.all([listGoogleVoices("en-US").catch(() => []), listGoogleVoices("en-GB").catch(() => [])]);
  const pick = (x: { voice: string; pitch: number; speakingRate: number; playbackRate: number }) => ({ voice: x.voice, pitch: x.pitch, speakingRate: x.speakingRate, playbackRate: x.playbackRate });
  return (
    <div>
      <PageHead
        back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }}
        title={t("📗 Từ vựng", "📗 単語", "📗 Vocabulary")}
        sub={t("Cấp độ, chủ đề, từ, IPA và giọng đọc của khu người lớn", "大人エリアのレベル・トピック・単語・IPA・読み上げ音声", "Levels, topics, words, IPA and voices for the adult area")}
        actions={
          <Link href="/admin/vocab/ipa" className="btn bg-white px-4 py-2 text-base ring-1 ring-amber-200 hover:bg-amber-100">
            🔤 IPA ({listIpa({ includeHidden: true }).length} {t("âm", "音", "sounds")} · {listPairs({ includeHidden: true }).length} {t("cặp", "ペア", "pairs")})
          </Link>
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("🎙️ Giọng đọc", "🎙️ 読み上げ音声", "🎙️ Voices")}</h2>
        <p className="text-sm">
          {missing ? <b className="text-amber-700">{t(`Còn ${missing} câu chưa có giọng AI (đang dùng giọng của máy).`, `AI 音声のない文が ${missing} 文あります（端末の音声を使用中）。`, `${missing} lines have no AI voice yet (using the device voice).`)}</b> : <b className="text-emerald-700">{t("Mọi câu đã có giọng AI.", "すべての文に AI 音声があります。", "Every line has an AI voice.")}</b>}
          {!ttsConfigured() && <span className="text-slate-500"> · {t("chưa có GOOGLE_TTS_KEY trên server", "サーバーに GOOGLE_TTS_KEY がありません", "GOOGLE_TTS_KEY not set on the server")}</span>}
        </p>
        {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
        <details>
          <summary className="cursor-pointer text-sm font-bold text-slate-600">{t("🇬🇧 Đổi giọng Anh-Anh", "🇬🇧 イギリス英語の声を変更", "🇬🇧 Change the British voice")}</summary>
          <div className="mt-3 space-y-2">
            <div className="text-right">
              <ResetVoiceButton variety="uk" />
            </div>
            <VoiceForm
              id="adult-uk"
              lang="en-GB"
              current={pick(voiceUk)}
              defaults={pick(ADULT_VOICE_UK)}
              voices={voicesUk}
              sample="Could you pass me the water bottle, please?"
              save={saveVocabVoiceUk}
              preview={previewVocabVoiceUk}
              rateLabel={t("Tốc độ phát", "再生速度", "Playback speed")}
              note={t("Đổi giọng, cao độ hoặc tốc độ đọc thì phải tạo lại mọi file giọng Anh-Anh. Chỉ đổi tốc độ phát thì không cần.", "声・ピッチ・読む速さを変えると、イギリス英語の音声ファイルをすべて作り直す必要があります。再生速度だけなら不要です。", "Changing the voice, pitch or speaking rate means remaking every British voice file. Changing only the playback speed does not.")}
            />
          </div>
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-bold text-slate-600">{t("🇺🇸 Đổi giọng Anh-Mỹ", "🇺🇸 アメリカ英語の声を変更", "🇺🇸 Change the American voice")}</summary>
          <div className="mt-3 space-y-2">
            <div className="text-right">
              <ResetVoiceButton variety="us" />
            </div>
            <VoiceForm
              id="adult"
              lang="en-US"
              current={pick(voice)}
              defaults={pick(ADULT_VOICE)}
              voices={voices}
              sample="Could you speak a little more slowly, please?"
              save={saveVocabVoice}
              preview={previewVocabVoice}
              rateLabel={t("Tốc độ phát", "再生速度", "Playback speed")}
              note={t("Đổi giọng, cao độ hoặc tốc độ đọc thì phải tạo lại mọi file giọng Anh-Mỹ. Chỉ đổi tốc độ phát thì không cần.", "声・ピッチ・読む速さを変えると、アメリカ英語の音声ファイルをすべて作り直す必要があります。再生速度だけなら不要です。", "Changing the voice, pitch or speaking rate means remaking every American voice file. Changing only the playback speed does not.")}
            />
          </div>
        </details>
        {(
          [
            ["uk", "adult-uk-m", "en-GB", voiceUkM, ADULT_VOICE_UK_M, voicesUk, saveVocabVoiceUkM, t("🇬🇧 Giọng nam Anh-Anh (hội thoại nghe)", "🇬🇧 イギリス英語の男性の声（リスニング）", "🇬🇧 British male voice (listening)")],
            ["us", "adult-m", "en-US", voiceM, ADULT_VOICE_M, voices, saveVocabVoiceM, t("🇺🇸 Giọng nam Anh-Mỹ (hội thoại nghe)", "🇺🇸 アメリカ英語の男性の声（リスニング）", "🇺🇸 American male voice (listening)")],
          ] as const
        ).map(([variety, id, lang, cur, def, list, save, label]) => (
          <details key={id}>
            <summary className="cursor-pointer text-sm font-bold text-slate-600">{label}</summary>
            <div className="mt-3 space-y-2">
              <div className="text-right">
                <ResetVoiceButton variety={variety} who="m" />
              </div>
              <VoiceForm
                id={id}
                lang={lang}
                current={pick(cur)}
                defaults={pick(def)}
                voices={list}
                sample="Sorry, could you say that again, please?"
                save={save}
                preview={variety === "uk" ? previewVocabVoiceUk : previewVocabVoice}
                rateLabel={t("Tốc độ phát", "再生速度", "Playback speed")}
                note={t("Dùng cho người nói giọng nam trong hội thoại nghe. Đổi giọng thì bấm “Tạo giọng AI còn thiếu” để tạo lại file.", "リスニングの会話で男性の話し手に使います。声を変えたら「足りない AI 音声を作成」を押してファイルを作り直してください。", "Used for male speakers in listening dialogues. After changing it, press “Make missing AI voices” to remake the files.")}
              />
            </div>
          </details>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">{t("Cấp độ", "レベル", "Levels")}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {levels.map((l, i) => {
            const words = l.topics.reduce((s, tp) => s + tp.words.length, 0);
            return (
              <li key={l.id} className={`card flex items-center gap-3 py-3 ${l.hidden ? "opacity-60" : ""}`}>
                <VocabMove kind="level" id={l.id} first={i === 0} last={i === levels.length - 1} />
                <Link href={`/admin/vocab/${l.id}`} className="min-w-0 flex-1 hover:underline">
                  <div className="font-bold">
                    {l.code} <span className="font-normal text-slate-500">{t(l.name.vi, l.name.ja, l.name.vi)}</span>{" "}
                    {l.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">{t("đang ẩn", "非表示", "hidden")}</span>}
                  </div>
                  <div className="text-sm text-slate-500">
                    {l.topics.length} {t("chủ đề", "トピック", "topics")} · {words} {t("từ", "語", "words")}
                  </div>
                </Link>
                <span className="text-slate-400">›</span>
              </li>
            );
          })}
        </ul>
        <details className="card">
          <summary className="cursor-pointer font-bold">{t("＋ Thêm cấp độ", "＋ レベルを追加", "＋ Add level")}</summary>
          <div className="mt-3">
            <LevelForm />
          </div>
        </details>
      </section>
      </div>
      <SaveBar />
    </div>
  );
}
