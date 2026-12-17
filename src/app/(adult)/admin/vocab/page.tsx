import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ADULT_VOICE } from "@/lib/kid-voices.mjs";
import { getAdultVoice, listGoogleVoices, missingWordAudio, ttsConfigured } from "@/lib/tts-server";
import { listIpa, listLevels, listPairs } from "@/lib/vocab";
import { VoiceForm } from "../characters/forms";
import { previewVocabVoice, saveVocabVoice } from "./actions";
import { LevelForm, ResetVoiceButton, WordAudioButton } from "./forms";
import { VocabMove } from "./move-buttons";

export default async function VocabAdmin() {
  await requireUser(["admin"]);
  const levels = listLevels({ includeHidden: true });
  const missing = missingWordAudio().length;
  const voice = getAdultVoice();
  const voices = await listGoogleVoices("en-US").catch(() => []);
  const pick = (x: { voice: string; pitch: number; speakingRate: number; playbackRate: number }) => ({ voice: x.voice, pitch: x.pitch, speakingRate: x.speakingRate, playbackRate: x.playbackRate });
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-sm text-slate-500 hover:underline">
          ← Quản lý
        </Link>
        <h1 className="text-3xl font-extrabold">📗 Từ vựng</h1>
        <p className="text-sm text-slate-500">Cấp độ, chủ đề, từ, phát âm IPA và cặp từ của khu người lớn.</p>
      </div>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">🎙️ Giọng đọc</h2>
        <p className="text-sm">
          {missing ? <b className="text-amber-700">Còn {missing} câu chưa có giọng AI (đang dùng giọng của máy).</b> : <b className="text-emerald-700">Mọi câu đã có giọng AI.</b>}
          {!ttsConfigured() && <span className="text-slate-500"> · chưa có GOOGLE_TTS_KEY trên server</span>}
        </p>
        {missing > 0 && ttsConfigured() && <WordAudioButton missing={missing} />}
        <details>
          <summary className="cursor-pointer text-sm font-bold text-slate-600">Đổi giọng</summary>
          <div className="mt-3 space-y-2">
            <div className="text-right">
              <ResetVoiceButton />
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
              note="Đổi giọng, cao độ hoặc tốc độ đọc thì phải tạo lại mọi file giọng AI của khu người lớn. Chỉ đổi tốc độ phát thì không cần."
            />
          </div>
        </details>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">Cấp độ</h2>
        <ul className="space-y-2">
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

      <Link href="/admin/vocab/ipa" className="card flex items-center gap-3 hover:bg-amber-50">
        <span className="text-4xl">🔤</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">Phát âm IPA và cặp từ</span>
          <span className="block text-sm text-slate-500">
            {listIpa({ includeHidden: true }).length} âm · {listPairs({ includeHidden: true }).length} cặp từ
          </span>
        </span>
        <span className="text-slate-400">›</span>
      </Link>
    </div>
  );
}
