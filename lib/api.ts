import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./session";
import { TENANT_INACTIVE, translateApiMessage } from "./error-messages";
import { rememberKeyExpiry } from "./key-expiry";
import { invalidateKey } from "./key-cache";
import type { Pagination } from "./types";

const BASE = (process.env.MINI_ERP_API_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

export type Query = Record<string, string | number | null | undefined>;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

type Opts = {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  query?: Query;
  /** ใช้ตอนตรวจ key ในหน้า login (ไม่อ่านจาก cookie) */
  apiKey?: string;
};

/** API key ของผู้ใช้ปัจจุบัน (จาก cookie) ถ้าไม่มีให้ไปหน้า login */
export async function sessionApiKey(): Promise<string> {
  const key = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!key) redirect("/login");
  return key;
}

export async function apiFetch<T>(
  path: string,
  opts: Opts = {},
): Promise<{ data: T; pagination?: Pagination }> {
  const key = opts.apiKey ?? (await sessionApiKey());

  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }

  const hasBody = opts.body !== undefined;
  let res: Response;
  try {
    res = await fetch(url, {
      method: opts.method ?? "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        ...(hasBody ? { "Content-Type": "application/json" } : {}),
      },
      body: hasBody ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK",
      `เชื่อมต่อ mini-erp ที่ ${BASE} ไม่ได้ กรุณาตรวจสอบว่าเซิร์ฟเวอร์เปิดอยู่`,
    );
  }

  const isWrite = !!opts.method && opts.method !== "GET";
  // ข้อมูลอาจเปลี่ยนแล้ว แคชรายการ (เช่นยอดคงเหลือใน dropdown) ต้องโหลดใหม่
  if (isWrite) invalidateKey(key);

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    // cookie ลบระหว่าง render ไม่ได้ จึงส่งต่อไปให้ route handler ลบ
    if (res.status === 401 && !opts.apiKey) redirect("/logout");
    throw new ApiError(
      res.status,
      json?.code ?? "ERROR",
      json?.error ?? res.statusText,
      Number(res.headers.get("Retry-After")) || undefined,
    );
  }
  // cookie ตั้งได้เฉพาะนอก render: คือตอนบันทึกข้อมูล และตอนตรวจ key ใน login/logout
  if (isWrite || opts.apiKey) {
    await rememberKeyExpiry(res.headers.get("X-API-Key-Expires-At"));
  }
  return { data: json?.data as T, pagination: json?.pagination };
}

/** Next.js ใช้ throw ภายใน (redirect, notFound) ต้องปล่อยให้ผ่านเสมอ */
export function isNextInternalError(e: unknown): boolean {
  const digest = (e as { digest?: unknown } | null)?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_");
}

export function friendlyMessage(e: unknown): string {
  if (e instanceof ApiError) {
    // 403 มีสองสาเหตุ: tenant ถูกปิด กับ scope ไม่พอ
    if (e.status === 403 && e.message === TENANT_INACTIVE)
      return "บัญชีองค์กร (tenant) ของ key นี้ถูกปิดใช้งาน";
    if (e.status === 403)
      return "API key นี้ไม่มีสิทธิ์ใช้งานส่วนนี้ (scope ไม่เพียงพอ)";
    if (e.status === 429)
      return e.retryAfterSeconds
        ? `เรียกใช้งานถี่เกินไป กรุณาลองใหม่ใน ${e.retryAfterSeconds} วินาที`
        : "เรียกใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองใหม่";
    // status 0 = ต่อ API ไม่ได้ ข้อความเป็นภาษาไทยอยู่แล้ว
    return translateApiMessage(e.status, e.message);
  }
  return "เกิดข้อผิดพลาดที่ไม่คาดคิด";
}

export type Result<T> = { ok: true; value: T } | { ok: false; message: string };

/** รับ promise ที่เริ่มทำงานแล้ว (เรียกขนานได้) และแปลง error เป็นข้อความ */
export async function tryApi<T>(p: Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await p };
  } catch (e) {
    if (isNextInternalError(e)) throw e;
    if (e instanceof ApiError) return { ok: false, message: friendlyMessage(e) };
    throw e;
  }
}

export type ActionState = { error?: string; message?: string };

/** ห่อ Server Action: แปลง ApiError เป็น state, ปล่อย redirect/notFound ผ่าน */
export async function runAction(
  fn: () => Promise<ActionState | void>,
): Promise<ActionState> {
  try {
    return (await fn()) ?? { message: "บันทึกเรียบร้อย" };
  } catch (e) {
    if (isNextInternalError(e)) throw e;
    if (e instanceof ApiError) return { error: friendlyMessage(e) };
    throw e;
  }
}
