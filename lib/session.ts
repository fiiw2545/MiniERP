import "server-only";
import { cookies } from "next/headers";
import { KEY_EXPIRY_COOKIE, SESSION_COOKIE } from "./session-cookie";

export { SESSION_COOKIE };

export async function setSessionKey(key: string) {
  (await cookies()).set(SESSION_COOKIE, key, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSessionKey(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function clearSessionKey() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(KEY_EXPIRY_COOKIE);
}
