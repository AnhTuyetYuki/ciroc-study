import Link from "next/link";
import { CharacterArt, CHARACTER_INFO } from "@/components/kids/character-art";
import { PHRASE_KEYS } from "@/content/kids";
import { requireUser } from "@/lib/auth";
import { getCharacters } from "@/lib/kid-characters";
import { CHARACTER_IDS } from "@/lib/kid-settings";
import { missingAudio } from "@/lib/tts-server";

export default async function CharactersPage() {
  await requireUser(["admin"]);
  const chars = getCharacters();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-sm text-slate-500 hover:underline">
          ← Quản lý
        </Link>
        <h1 className="text-3xl font-extrabold">🧸 Nhân vật</h1>
        <p className="text-sm text-slate-500">Đổi giọng và câu thoại của Kevin, Mai, Umi. Câu để trống thì nhân vật không nói và không chuyển động.</p>
      </div>
      <ul className="space-y-3">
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
                    🎙️ {ch.voice.voice} · {filled}/{PHRASE_KEYS.length} câu thoại
                    {missing > 0 && <b className="text-amber-700"> · còn {missing} câu chưa có giọng AI</b>}
                  </span>
                </span>
                <span className="text-slate-400">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-slate-500">
        Tên đồ vật, tiếng kêu và câu hỏi “… ở đâu?” sửa ở{" "}
        <Link href="/admin/kids" className="underline">
          📚 Nội dung khu bé
        </Link>
        .
      </p>
    </div>
  );
}
