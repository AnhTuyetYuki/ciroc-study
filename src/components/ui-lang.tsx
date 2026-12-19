"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT, type T, type UiLang } from "@/lib/i18n";

const Ctx = createContext<UiLang>("ja");

export function UiProvider({ value, children }: { value: UiLang; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi(): UiLang {
  return useContext(Ctx);
}

/** t(vi, ja, en) trong thành phần chạy trên trình duyệt */
export function useT(): T {
  const lang = useContext(Ctx);
  return useMemo(() => makeT(lang), [lang]);
}
