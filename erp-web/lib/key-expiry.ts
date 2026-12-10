import "server-only";
import { cookies } from "next/headers";
import { KEY_EXPIRY_COOKIE } from "./session-cookie";

/**
 * จำวันหมดอายุของ key จาก header ของ API เพื่อให้แบนเนอร์ไม่ต้องยิง request เพิ่ม
 * API ส่ง header มาเฉพาะเมื่อ key เข้าช่วงใกล้หมดอายุ จึงลบ cookie เมื่อไม่มี header
 * เรียกได้เฉพาะใน Server Action / Route Handler (ระหว่าง render ตั้ง cookie ไม่ได้)
 */
export async function rememberKeyExpiry(expiresAt: string | null) {
  const jar = await cookies();
  if (!expiresAt) {
    jar.delete(KEY_EXPIRY_COOKIE);
    return;
  }
  jar.set(KEY_EXPIRY_COOKIE, expiresAt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

/** จำนวนวันที่เหลือ (ปัดขึ้น) หรือ undefined ถ้าไม่มีข้อมูลหรือเลยกำหนดแล้ว */
export async function keyExpiresInDays(): Promise<number | undefined> {
  const value = (await cookies()).get(KEY_EXPIRY_COOKIE)?.value;
  if (!value) return undefined;
  const days = Math.ceil((Date.parse(value) - Date.now()) / 86_400_000);
  return days > 0 ? days : undefined;
}
