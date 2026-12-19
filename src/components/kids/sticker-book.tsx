"use client";

import { spokenName, type KidCategory } from "@/content/kids";
import { CharacterButton } from "./character";
import { KidPicture } from "./kid-picture";
import { useKid } from "./kid-context";
import { KidTopBar } from "./top-bar";
import { useT } from "@/components/ui-lang";

/** Sổ nhãn dán: hình bé đã tìm đúng ngay lần đầu trong trò chơi "… ở đâu?". Chưa có thì hiện bóng mờ. */
export function StickerBook({ categories, earned }: { categories: KidCategory[]; earned: string[] }) {
  const t = useT();
  const { chars, say, sayPhrase, setMood } = useKid();
  const have = new Set(earned);
  return (
    <div className="pb-24">
      <KidTopBar back="/kids" emoji="🧺">
        {chars.map((c) => (
          <CharacterButton key={c} id={c} size="sm" onClick={() => sayPhrase(c, "collectAll")} />
        ))}
        <span className="rounded-full bg-white/80 px-4 py-1.5 text-2xl font-extrabold text-amber-600 shadow-sm ring-1 ring-black/5">
          {have.size} ⭐
        </span>
      </KidTopBar>
      <div className="mx-auto max-w-5xl space-y-4 px-3 pt-3">
        {categories.map((c, ci) => (
          <section key={c.id} className="rounded-[2rem] p-3 shadow-sm ring-4 ring-white" style={{ background: c.color }}>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
              <div className="flex items-center justify-center">
                <KidPicture item={c} className="h-12 w-12 sm:h-14 sm:w-14" />
              </div>
              {c.objects.map((o) => {
                const ok = have.has(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => {
                      const who = chars[ci % chars.length];
                      setMood(who, "happy");
                      say(who, spokenName(o));
                    }}
                    aria-label={ok ? t(o.name.vi, o.name.ja, o.name.en) : t("Chưa có", "まだ", "Not yet")}
                    className={`flex aspect-square items-center justify-center rounded-2xl ${ok ? "bg-white shadow active:scale-90" : "bg-white/40"}`}
                  >
                    <KidPicture item={o} className={`h-3/4 w-3/4 ${ok ? "" : "opacity-15 grayscale"}`} />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
