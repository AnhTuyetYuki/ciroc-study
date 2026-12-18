import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { SaveBar } from "@/components/save-bar";
import { requireUser } from "@/lib/auth";
import { ADULT_VOICE, ADULT_VOICE_UK } from "@/lib/kid-voices.mjs";
import { getAdultVoice, listGoogleVoices, missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listIpa, listLevels, listPairs } from "@/lib/vocab";
import { VoiceForm } from "../characters/forms";
import { previewVocabVoice, previewVocabVoiceUk, saveVocabVoice, saveVocabVoiceUk } from "./actions";
import { LevelForm, ResetVoiceButton, WordAudioButton } from "./forms";
import { VocabMove } from "./move-buttons";

export default async function VocabAdmin() {
  await requireUser(["admin"]);
  const levels = listLevels({ includeHidden: true });
  const missing = missingWordAudio().length;
  const voice = getAdultVoice("us");
  const voiceUk = getAdultVoice("uk");
  const [voices, voicesUk] = await Promise.all([listGoogleVoices("en-US").catch(() => []), listGoogleVoices("en-GB").catch(() => [])]);
  const pick = (x: { voice: string; pitch: number; speakingRate: number; playbackRate: number }) => ({ voice: x.voice, pitch: x.pitch, speakingRate: x.speakingRate, playbackRate: x.playbackRate });
  return (
    <div>
      <PageHead
        back={{ href: "/admin", label: "Quản lý" }}
        title="📗 Từ vựng"
        sub="Cấp độ, chủ đề, từ, IPA và giọng đọc của khu người lớn"
        actions={
          <Link href="/admin/vocab/ipa" className="btn bg-white px-4 py-2 text-base ring-1 ring-amber-200 hover:bg-amber-100">
            🔤 IPA ({listIpa({ includeHidden: true }).length} âm · {listPairs({ includeHidden: true }).length} cặp)
          </Link>
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">🎙️ Giọng đọc</h2>
        <p className="text-sm">
          {missing ? <b className="text-amber-700">Còn {missing} câu chưa có giọng AI (đang dùng giọng của máy).</b> : <b className="text-emerald-700">Mọi câu đã có giọng AI.</b>}
          {!ttsConfigured() && <span className="text-slate-500"> · chưa có GOOGLE_TTS_KEY trên server</span>}
        </p>
        {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
        <details>
          <summary className="cursor-pointer text-sm font-bold text-slate-600">🇬🇧 Đổi giọng Anh-Anh</summary>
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
              rateLabel="Tốc độ phát"
              note="Đổi giọng, cao độ hoặc tốc độ đọc thì phải tạo lại mọi file giọng Anh-Anh. Chỉ đổi tốc độ phát thì không cần."
            />
          </div>
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-bold text-slate-600">🇺🇸 Đổi giọng Anh-Mỹ</summary>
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
              rateLabel="Tốc độ phát"
              note="Đổi giọng, cao độ hoặc tốc độ đọc thì phải tạo lại mọi file giọng Anh-Mỹ. Chỉ đổi tốc độ phát thì không cần."
            />
          </div>
        </details>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">Cấp độ</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {levels.map((l, i) => {
            const words = l.topics.reduce((s, t) => s + t.words.length, 0);
            return (
              <li key={l.id} className={`card flex items-center gap-3 py-3 ${l.hidden ? "opacity-60" : ""}`}>
                <VocabMove kind="level" id={l.id} first={i === 0} last={i === levels.length - 1} />
                <Link href={`/admin/vocab/${l.id}`} className="min-w-0 flex-1 hover:underline">
                  <div className="font-bold">
                    {l.code} <span className="font-normal text-slate-500">{l.name.vi}</span>{" "}
                    {l.hidden && <span className="rounded bg-slate-200 px-1.5 text-xs font-normal">đang ẩn</span>}
                  </div>
                  <div className="text-sm text-slate-500">
                    {l.topics.length} chủ đề · {words} từ
                  </div>
                </Link>
                <span className="text-slate-400">›</span>
              </li>
            );
          })}
        </ul>
        <details className="card">
          <summary className="cursor-pointer font-bold">＋ Thêm cấp độ</summary>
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
