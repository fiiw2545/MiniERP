"use server";

import { redirect } from "next/navigation";
import { ApiError, apiFetch, friendlyMessage, isNextInternalError, type ActionState } from "@/lib/api";
import { clearSessionKey, setSessionKey } from "@/lib/session";
import { TENANT_INACTIVE } from "@/lib/error-messages";
import { rememberKeyExpiry } from "@/lib/key-expiry";

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const key = String(formData.get("apiKey") ?? "").trim();
  if (!key) return { error: "กรุณากรอก API key" };

  // ล้างวันหมดอายุของ key ก่อนหน้า
  await rememberKeyExpiry(null);

  try {
    // ตรวจว่า key ใช้ได้: 401 = key ผิด/หมดอายุ
    // 403 มีสองแบบ: ไม่มี scope products:read (ถือว่าเข้าได้) กับ tenant ถูกปิดใช้งาน (เข้าไม่ได้)
    await apiFetch("/api/products", { apiKey: key, query: { limit: 1 } });
  } catch (e) {
    if (isNextInternalError(e)) throw e;
    if (e instanceof ApiError) {
      if (e.status === 401) return { error: "API key ไม่ถูกต้องหรือหมดอายุ" };
      if (e.status !== 403 || e.message === TENANT_INACTIVE)
        return { error: friendlyMessage(e) };
    } else throw e;
  }

  await setSessionKey(key);
  redirect("/");
}

export async function logoutAction() {
  await clearSessionKey();
  redirect("/login");
}
