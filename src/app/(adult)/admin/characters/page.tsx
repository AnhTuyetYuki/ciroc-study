import Link from "next/link";
import { CharacterArt, CHARACTER_INFO } from "@/components/kids/character-art";
import { PHRASE_KEYS } from "@/content/kids";
import { PageHead } from "@/components/page-head";
import { requireUser } from "@/lib/auth";
import { getCharacters } from "@/lib/kid-characters";
import { CHARACTER_IDS } from "@/lib/kid-settings";
import { missingAudio } from "@/lib/tts-server";
import { getT } from "@/lib/i18n-server";

export default async function CharactersPage() {
  await requireUser(["admin"]);
  const t = await getT();
  const chars = getCharacters();
  return (
    <div className="space-y-4">
      <PageHead back={{ href: "/admin", label: t("Quản lý", "管理", "Admin") }} title={t("🧸 Nhân vật", "🧸 キャラクター", "🧸 Characters")} sub={t("Đổi giọng và câu thoại. Câu để trống thì nhân vật không nói, không chuyển động.", "声とセリフを変更します。空欄のセリフでは、キャラクターは話さず動きません。", "Change voices and lines. With a blank line the character neither speaks nor moves.")} />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CHARACTER_IDS.map((c) => {
          const info = CHARACTER_INFO[c];
          const ch = chars[c];
          const filled = PHRASE_KEYS.filter((k) => ch.phrases[k]).length;
          const missing = missingAudio(c).length;
          return (
            <li key={c}>
              <Link href={`/admin/characters/${c}`} className="card flex items-center gap-4 hover:bg-amber-50">
                <CharacterArt id={c} className="h-20 w-16 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold">
                    {info.name} <span className="text-sm font-normal text-slate-500">· {info.label}</span>
                  </span>
                  <span className="block truncate text-sm text-slate-500">
                    🎙️ {ch.voice.voice} · {filled}/{PHRASE_KEYS.length} {t("câu thoại", "セリフ", "lines")}
                    {missing > 0 && <b className="text-amber-700"> · {t(`còn ${missing} câu chưa có giọng AI`, `AI 音声なし ${missing} 文`, `${missing} lines without AI voice`)}</b>}
                  </span>
                </span>
                <span className="text-slate-400">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-slate-500">
        {t("Tên đồ vật, tiếng kêu và câu hỏi “… ở đâu?” sửa ở", "ものの名前・鳴き声・「…はどこ？」の質問は次の場所で編集します：", "Object names, sounds and the “Where is …?” question are edited in")}{" "}
        <Link href="/admin/kids" className="underline">
          {t("📚 Nội dung khu bé", "📚 こどもエリアの内容", "📚 Kids area content")}
        </Link>
        .
      </p>
    </div>
  );
}
