import { twemojiFile } from "@/content/kids";

/** Hình emoji (bộ Twemoji đi kèm trang, giống nhau trên mọi máy). Thêm emoji mới: npm run sync:emoji */
export function Emoji({ e, className = "", label }: { e: string; className?: string; label?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/twemoji/${twemojiFile(e)}`}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      draggable={false}
      className={`inline-block select-none ${className}`}
    />
  );
}
