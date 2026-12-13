import "server-only";
import { notFound } from "next/navigation";
import { requireLogin } from "./auth";
import { getProfile } from "./data";

/** Kiểm tra đăng nhập và lấy hồ sơ từ tham số URL [id] */
export async function loadProfile(params: Promise<{ id: string }>) {
  await requireLogin();
  const { id } = await params;
  const profile = /^\d+$/.test(id) ? getProfile(Number(id)) : undefined;
  if (!profile) notFound();
  return profile;
}
