import { Emoji } from "../emoji";

/** Hình của danh mục/đồ vật: ảnh (nếu đã chọn ở trang quản lý) hoặc emoji */
export function KidPicture({ item, className = "" }: { item: { emoji: string; image?: string | null }; className?: string }) {
  if (item.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/media/img/${item.image}`}
        alt=""
        aria-hidden
        draggable={false}
        className={`pointer-events-none inline-block object-contain select-none ${className}`}
      />
    );
  }
  return <Emoji e={item.emoji} className={className} />;
}
