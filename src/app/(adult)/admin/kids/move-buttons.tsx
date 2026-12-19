import { moveItem } from "./actions";
import { getT } from "@/lib/i18n-server";

export async function MoveButtons({ kind, id, first, last }: { kind: "category" | "object"; id: string; first: boolean; last: boolean }) {
  const t = await getT();
  return (
    <form action={moveItem} className="flex flex-col">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <button name="dir" value="up" disabled={first} aria-label={t("Lên trên", "上へ", "Move up")} className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▲
      </button>
      <button name="dir" value="down" disabled={last} aria-label={t("Xuống dưới", "下へ", "Move down")} className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▼
      </button>
    </form>
  );
}
