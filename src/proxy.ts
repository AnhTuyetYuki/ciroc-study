import { NextResponse, type NextRequest } from "next/server";

/**
 * Chưa có cookie đăng nhập thì chuyển tới /login (kiểm tra nhanh).
 * Phiên có hợp lệ không, quyền gì: mỗi trang / server action kiểm tra lại với DB.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has("study_session")) return NextResponse.next();
  const url = new URL("/login", request.url);
  const next = request.nextUrl.pathname;
  if (next !== "/") url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!login|api/health|upload/|_next/|twemoji/|favicon.ico|icon.svg|apple-icon|manifest.webmanifest).*)"],
};
