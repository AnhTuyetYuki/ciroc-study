"use client";

import { useEffect } from "react";
import { kidTick } from "@/app/kids/actions";

/** Đếm thời gian chơi: mỗi phút màn hình đang hiện thì báo về máy chủ một lần */
export function KidTimer() {
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void kidTick().catch(() => {});
    }, 60_000);
    return () => clearInterval(id);
  }, []);
  return null;
}
