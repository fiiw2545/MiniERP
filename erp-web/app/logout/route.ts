import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { clearSessionKey, getSessionKey } from "@/lib/session";

/**
 * ปลายทางเมื่อ API ตอบ 401: ลบ cookie แล้วกลับไปหน้า login
 * ตรวจ key ซ้ำก่อนลบ เพื่อไม่ให้ลิงก์จากเว็บอื่นมาสั่ง logout คนที่ key ยังใช้ได้
 */
export async function GET() {
  const key = await getSessionKey();
  if (key) {
    let invalid = false;
    try {
      await apiFetch("/api/products", { apiKey: key, query: { limit: 1 } });
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      invalid = e.status === 401;
    }
    if (!invalid) redirect("/");
    await clearSessionKey();
  }
  redirect("/login?expired=1");
}
