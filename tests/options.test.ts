import { afterEach, describe, expect, it } from "vitest";
import { getProductOptions, getSupplierOptions } from "@/lib/options";
import { apiFetch } from "@/lib/api";
import { clearKeyCache } from "@/lib/key-cache";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { cookieJar, mockFetch, requestOf } from "./helpers";

afterEach(() => clearKeyCache());

const product = (n: number, extra: object = {}) => ({
  id: `p${n}`,
  sku: `SKU-${n}`,
  name: `สินค้า ${n}`,
  price: "10.00",
  stock: n,
  reorderLevel: 0,
  isActive: true,
  ...extra,
});

describe("getProductOptions", () => {
  it("โหลดทุกหน้าจนครบ totalPages", async () => {
    cookieJar.set(SESSION_COOKIE, "k");
    const fetch = mockFetch(
      { body: { data: [product(1)], pagination: { page: 1, totalPages: 2 } } },
      { body: { data: [product(2, { isActive: false })], pagination: { page: 2, totalPages: 2 } } },
    );
    const opts = await getProductOptions();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(requestOf(fetch, 0).url.searchParams.get("isActive")).toBe("true");
    expect(requestOf(fetch, 1).url.searchParams.get("page")).toBe("2");
    expect(opts.map((o) => o.id)).toEqual(["p1", "p2"]);
    expect(opts[1].name).toContain("(ปิดใช้งาน)");
    expect(opts[0].saleInfo).toContain("คงเหลือ 1");
  });

  it("หยุดที่เพดาน 20 หน้า", async () => {
    cookieJar.set(SESSION_COOKIE, "k");
    const fetch = mockFetch({ body: { data: [product(1)], pagination: { page: 1, totalPages: 99 } } });
    await getProductOptions();
    expect(fetch).toHaveBeenCalledTimes(20);
  });

  it("includeInactive ไม่ส่งตัวกรอง isActive", async () => {
    cookieJar.set(SESSION_COOKIE, "k");
    const fetch = mockFetch({ body: { data: [], pagination: { page: 1, totalPages: 1 } } });
    await getProductOptions({ includeInactive: true });
    expect(requestOf(fetch).url.searchParams.has("isActive")).toBe(false);
  });

  it("เปิดซ้ำภายใน TTL ไม่ยิง API ใหม่ แต่หลังบันทึกข้อมูลจะโหลดใหม่", async () => {
    cookieJar.set(SESSION_COOKIE, "k");
    const fetch = mockFetch({ body: { data: [product(1)], pagination: { page: 1, totalPages: 1 } } });
    await getProductOptions();
    await getProductOptions();
    expect(fetch).toHaveBeenCalledTimes(1);

    await apiFetch("/api/sales/orders", { method: "POST", body: {} });
    expect(fetch).toHaveBeenCalledTimes(2);

    await getProductOptions();
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("แคชแยกตาม API key", async () => {
    const fetch = mockFetch({ body: { data: [], pagination: { page: 1, totalPages: 1 } } });
    cookieJar.set(SESSION_COOKIE, "k1");
    await getSupplierOptions();
    cookieJar.set(SESSION_COOKIE, "k2");
    await getSupplierOptions();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect((requestOf(fetch, 1).init.headers as Record<string, string>).Authorization).toBe("Bearer k2");
  });
});
