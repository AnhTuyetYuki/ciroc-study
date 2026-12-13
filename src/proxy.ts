import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/session";

/** Chưa đăng nhập thì chuyển tới /login. (Các trang/server action vẫn tự kiểm tra lại.) */
export function proxy(request: NextRequest) {
  if (verifySessionValue(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/login", request.url);
  const next = request.nextUrl.pathname;
  if (next !== "/") url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!login|api/health|_next/|favicon.ico|icon.svg|manifest.webmanifest).*)"],
};
