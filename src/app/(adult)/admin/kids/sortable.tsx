"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useT } from "@/components/ui-lang";
import { reorderItems } from "./actions";

/** Danh sách kéo thả: giữ nút ⠿ rồi kéo tới vị trí mới (chuột hoặc ngón tay). Thả ra là lưu. */
type Props = { kind: "category" | "object"; items: { id: string; node: ReactNode; className?: string }[]; className?: string };

export function Sortable(props: Props) {
  // thứ tự trên server đổi (▲▼, thêm, xóa) thì bắt đầu lại từ thứ tự mới
  return <SortableList key={props.items.map((i) => i.id).join("|")} {...props} />;
}

function SortableList({ kind, items, className = "" }: Props) {
  const t = useT();
  const sig = items.map((i) => i.id).join("|");
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  const orderRef = useRef(order);
  const [drag, setDragState] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null);
  const setDrag = (v: string | null) => {
    dragRef.current = v;
    setDragState(v);
  };
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // kéo tới mép trên/dưới màn hình thì tự cuộn
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const raf = useRef(0);
  function autoScroll() {
    const p = pointer.current;
    if (!p) return;
    const edge = 70;
    const dy = p.y < edge ? -(edge - p.y) / 4 : p.y > innerHeight - edge ? (p.y - (innerHeight - edge)) / 4 : 0;
    if (dy) {
      scrollBy(0, dy);
      moveTo(p.x, p.y);
    }
    raf.current = requestAnimationFrame(autoScroll);
  }

  const byId = new Map(items.map((i) => [i.id, i]));

  function moveTo(x: number, y: number) {
    const drag = dragRef.current;
    if (!drag) return;
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-sort-id]");
    const over = el?.dataset.sortId;
    if (!over || over === drag) return;
    const next = orderRef.current.filter((id) => id !== drag);
    const at = next.indexOf(over);
    const before = orderRef.current.indexOf(over) < orderRef.current.indexOf(drag);
    next.splice(before ? at : at + 1, 0, drag);
    orderRef.current = next;
    setOrder(next);
  }

  function drop() {
    pointer.current = null;
    cancelAnimationFrame(raf.current);
    if (!dragRef.current) return;
    setDrag(null);
    const ids = orderRef.current;
    if (ids.join("|") === sig) return;
    start(async () => {
      const r = await reorderItems(kind, ids);
      setError(r.error ?? "");
    });
  }

  return (
    <>
      <ul className={`${className} ${pending ? "opacity-70" : ""}`}>
        {order.map((id) => {
          const it = byId.get(id);
          if (!it) return null;
          return (
            <li key={id} data-sort-id={id} className={`${it.className ?? ""} ${drag === id ? "relative z-10 scale-[1.02] shadow-xl ring-2 ring-amber-400" : ""}`}>
              <button
                type="button"
                aria-label={t("Kéo để sắp xếp", "ドラッグして並べ替え", "Drag to reorder")}
                title={t("Kéo để sắp xếp", "ドラッグして並べ替え", "Drag to reorder")}
                className="cursor-grab touch-none rounded-lg px-1 text-xl leading-none text-slate-400 select-none hover:bg-amber-100 active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrag(id);
                  pointer.current = { x: e.clientX, y: e.clientY };
                  cancelAnimationFrame(raf.current);
                  raf.current = requestAnimationFrame(autoScroll);
                }}
                onPointerMove={(e) => {
                  pointer.current = { x: e.clientX, y: e.clientY };
                  moveTo(e.clientX, e.clientY);
                }}
                onPointerUp={drop}
                onPointerCancel={drop}
              >
                ⠿
              </button>
              {it.node}
            </li>
          );
        })}
      </ul>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </>
  );
}
