import { moveItem } from "./actions";

export function MoveButtons({ kind, id, first, last }: { kind: "category" | "object"; id: string; first: boolean; last: boolean }) {
  return (
    <form action={moveItem} className="flex flex-col">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <button name="dir" value="up" disabled={first} aria-label="Lên trên" className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▲
      </button>
      <button name="dir" value="down" disabled={last} aria-label="Xuống dưới" className="rounded-lg px-2 leading-6 hover:bg-amber-100 disabled:opacity-20">
        ▼
      </button>
    </form>
  );
}
