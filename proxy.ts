import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "./lib/session-cookie";

// ถ้ายังไม่มี cookie ของ API key ให้ไปหน้า login
// (การตรวจว่า key ใช้ได้จริงเกิดตอนเรียก API: 401 จะ redirect ไป /logout เพื่อลบ cookie)
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|logout|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
