import type { VocabKind } from "@/lib/vocab";
import { moveVocab } from "./actions";

export function VocabMove({ kind, id, first, last }: { kind: VocabKind; id: string; first: boolean; last: boolean }) {
  return (
    <form action={moveVocab} className="flex shrink-0 flex-col">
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
