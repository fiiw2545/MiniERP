import { afterEach, describe, expect, it } from "vitest";
import {
  ApiError,
  apiFetch,
  friendlyMessage,
  isNextInternalError,
  runAction,
  tryApi,
} from "@/lib/api";
import { cachedForKey, clearKeyCache } from "@/lib/key-cache";
import { KEY_EXPIRY_COOKIE, SESSION_COOKIE } from "@/lib/session-cookie";
import { cookieJar, mockFetch, requestOf } from "./helpers";

afterEach(() => clearKeyCache());

function login(key = "test-key") {
  cookieJar.set(SESSION_COOKIE, key);
}

async function thrown(p: Promise<unknown>): Promise<unknown> {
  try {
    await p;
  } catch (e) {
    return e;
  }
  throw new Error("expected rejection");
}

describe("apiFetch", () => {
  it("ไม่มี cookie: redirect ไป /login", async () => {
    const e = await thrown(apiFetch("/api/products"));
    expect(isNextInternalError(e)).toBe(true);
    expect((e as { digest: string }).digest).toContain("/login");
  });

  it("ส่ง Bearer key และ query (ข้ามค่าว่าง) แล้วคืน data/pagination", async () => {
    login("abc");
    const fetch = mockFetch({
      body: { data: [{ id: "1" }], pagination: { page: 1, totalPages: 1 } },
    });
    const res = await apiFetch("/api/products", {
      query: { search: "x", page: 2, empty: "", none: undefined, nil: null },
    });
    const { url, init } = requestOf(fetch);
    expect(url.pathname).toBe("/api/products");
    expect(Object.fromEntries(url.searchParams)).toEqual({ search: "x", page: "2" });
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer abc");
    expect(init.method).toBe("GET");
    expect(init.body).toBeUndefined();
    expect(res.data).toEqual([{ id: "1" }]);
    expect(res.pagination).toMatchObject({ totalPages: 1 });
  });

  it("POST ส่ง JSON body และจำวันหมดอายุของ key", async () => {
    login();
    const fetch = mockFetch({
      status: 201,
      body: { data: { id: "9" } },
      headers: { "X-API-Key-Expires-At": "2027-01-01T00:00:00Z" },
    });
    await apiFetch("/api/products", { method: "POST", body: { sku: "A" } });
    const { init } = requestOf(fetch);
    expect(init.body).toBe(JSON.stringify({ sku: "A" }));
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
    expect(cookieJar.get(KEY_EXPIRY_COOKIE)).toBe("2027-01-01T00:00:00Z");
  });

  it("GET ไม่แตะ cookie วันหมดอายุ (ตั้ง cookie ระหว่าง render ไม่ได้)", async () => {
    login();
    cookieJar.set(KEY_EXPIRY_COOKIE, "old");
    mockFetch({ body: { data: [] } });
    await apiFetch("/api/products");
    expect(cookieJar.get(KEY_EXPIRY_COOKIE)).toBe("old");
  });

  it("ต่อ API ไม่ได้: ApiError status 0 ข้อความภาษาไทย", async () => {
    login();
    mockFetch(new TypeError("fetch failed"));
    const e = await thrown(apiFetch("/api/products"));
    expect(e).toBeInstanceOf(ApiError);
    expect((e as ApiError).status).toBe(0);
    expect((e as ApiError).message).toContain("เชื่อมต่อ mini-erp");
  });

  it("แปลง error ของ API เป็น ApiError พร้อม code และ Retry-After", async () => {
    login();
    mockFetch({
      status: 429,
      body: { error: "Too many requests", code: "RATE_LIMITED" },
      headers: { "Retry-After": "12" },
    });
    const e = (await thrown(apiFetch("/api/products"))) as ApiError;
    expect(e.status).toBe(429);
    expect(e.code).toBe("RATE_LIMITED");
    expect(e.retryAfterSeconds).toBe(12);
  });

  it("401 จาก cookie: redirect ไป /logout", async () => {
    login();
    mockFetch({ status: 401, body: { error: "Invalid API key" } });
    const e = await thrown(apiFetch("/api/products"));
    expect((e as { digest: string }).digest).toContain("/logout");
  });

  it("401 ตอนตรวจ key ใน login: เป็น ApiError (ไม่ redirect)", async () => {
    mockFetch({ status: 401, body: { error: "Invalid API key" } });
    const e = await thrown(apiFetch("/api/products", { apiKey: "bad" }));
    expect(e).toBeInstanceOf(ApiError);
    expect((e as ApiError).status).toBe(401);
  });

  it("การบันทึกข้อมูลล้างแคชของ key นั้น แม้ API ตอบ error", async () => {
    login("k");
    let loads = 0;
    const load = async () => ++loads;
    await cachedForKey("k", "products", 60_000, load);

    mockFetch({ status: 409, body: { error: "SKU already exists" } });
    await thrown(apiFetch("/api/products", { method: "POST", body: {} }));

    expect(await cachedForKey("k", "products", 60_000, load)).toBe(2);
  });
});

describe("friendlyMessage", () => {
  it("403 แยก tenant ปิด กับ scope ไม่พอ", () => {
    expect(friendlyMessage(new ApiError(403, "FORBIDDEN", "Tenant is inactive"))).toContain("tenant");
    expect(friendlyMessage(new ApiError(403, "FORBIDDEN", "Missing scope"))).toContain("scope");
  });

  it("429 บอกเวลารอถ้ามี", () => {
    expect(friendlyMessage(new ApiError(429, "X", "", 30))).toContain("30 วินาที");
    expect(friendlyMessage(new ApiError(429, "X", ""))).toContain("รอสักครู่");
  });

  it("แปลข้อความอื่นเป็นไทย", () => {
    expect(friendlyMessage(new ApiError(404, "NOT_FOUND", "Product not found"))).toBe("ไม่พบสินค้า");
  });

  it("error ที่ไม่ใช่ ApiError", () => {
    expect(friendlyMessage(new Error("x"))).toBe("เกิดข้อผิดพลาดที่ไม่คาดคิด");
  });
});

describe("tryApi", () => {
  it("สำเร็จคืน ok", async () => {
    expect(await tryApi(Promise.resolve(5))).toEqual({ ok: true, value: 5 });
  });

  it("ApiError คืนข้อความ", async () => {
    const r = await tryApi(Promise.reject(new ApiError(404, "NOT_FOUND", "Sales order not found")));
    expect(r).toEqual({ ok: false, message: "ไม่พบใบขาย" });
  });

  it("ปล่อย redirect ของ Next และ error อื่นผ่าน", async () => {
    const redirect = Object.assign(new Error("r"), { digest: "NEXT_REDIRECT;replace;/x;307;" });
    await expect(tryApi(Promise.reject(redirect))).rejects.toBe(redirect);
    const bug = new TypeError("bug");
    await expect(tryApi(Promise.reject(bug))).rejects.toBe(bug);
  });
});

describe("runAction", () => {
  it("ไม่คืนค่า: ข้อความบันทึกเรียบร้อย", async () => {
    expect(await runAction(async () => {})).toEqual({ message: "บันทึกเรียบร้อย" });
  });

  it("คืน state ที่ action ส่งมา", async () => {
    expect(await runAction(async () => ({ message: "ok" }))).toEqual({ message: "ok" });
  });

  it("ApiError เป็น state.error", async () => {
    const r = await runAction(async () => {
      throw new ApiError(409, "CONFLICT", "SKU already exists");
    });
    expect(r).toEqual({ error: "SKU นี้มีอยู่แล้ว" });
  });

  it("ปล่อย notFound ของ Next ผ่าน", async () => {
    const nf = Object.assign(new Error("nf"), { digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
    await expect(
      runAction(async () => {
        throw nf;
      }),
    ).rejects.toBe(nf);
  });
});
