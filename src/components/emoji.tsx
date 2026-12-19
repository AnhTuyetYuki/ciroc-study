import { specialPicture, twemojiFile } from "@/content/kids";
import { SpecialPictureSvg } from "./special-picture";

/** Hình emoji (bộ Twemoji đi kèm trang, giống nhau trên mọi máy). Thêm emoji mới: npm run sync:emoji.
 *  Hình đặc biệt [num:11], [clock:1:05], [shape:oval], [cal:1] được vẽ bằng SVG. */
export function Emoji({ e, className = "", label }: { e: string; className?: string; label?: string }) {
  const sp = specialPicture(e);
  if (sp) return <SpecialPictureSvg p={sp} className={className} label={label} />;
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
