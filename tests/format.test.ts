import { describe, expect, it } from "vitest";
import {
  dayEndBkk,
  dayStartBkk,
  first,
  formatDate,
  formatMoney,
  isLowStock,
  pageOf,
  signedQty,
} from "@/lib/format";

describe("formatMoney", () => {
  it("แสดงเป็นเงินบาทพร้อมทศนิยม 2 ตำแหน่ง", () => {
    expect(formatMoney(1234.5)).toMatch(/1,234\.50/);
    expect(formatMoney("1234.5")).toMatch(/฿/);
  });
});

describe("formatDate", () => {
  it("ค่าว่างแสดงเป็น -", () => {
    expect(formatDate(null)).toBe("-");
    expect(formatDate(undefined)).toBe("-");
    expect(formatDate("")).toBe("-");
  });

  it("แปลงเป็นเวลาไทย (UTC+7)", () => {
    // 17:30 UTC = 00:30 วันถัดไปเวลาไทย
    const s = formatDate("2026-01-31T17:30:00Z");
    expect(s).toContain("00:30");
    expect(s).toContain("1");
  });
});

describe("dayStartBkk / dayEndBkk", () => {
  it("แปลงวันที่จาก <input type=date> เป็นต้นวัน/สิ้นวันเวลาไทย", () => {
    expect(dayStartBkk("2026-03-05")).toBe("2026-03-05T00:00:00+07:00");
    expect(dayEndBkk("2026-03-05")).toBe("2026-03-05T23:59:59.999+07:00");
  });

  it("ค่าที่ไม่ใช่ YYYY-MM-DD ส่งต่อตามเดิม", () => {
    expect(dayStartBkk("2026-03-05T10:00:00Z")).toBe("2026-03-05T10:00:00Z");
    expect(dayEndBkk("")).toBe("");
  });
});

describe("isLowStock", () => {
  it("ต่ำกว่าหรือเท่ากับจุดสั่งซื้อซ้ำ", () => {
    expect(isLowStock({ isActive: true, stock: 5, reorderLevel: 5 })).toBe(true);
    expect(isLowStock({ isActive: true, stock: 6, reorderLevel: 5 })).toBe(false);
  });

  it("ไม่นับสินค้าที่ปิดใช้งาน หรือ reorderLevel 0", () => {
    expect(isLowStock({ isActive: false, stock: 0, reorderLevel: 5 })).toBe(false);
    expect(isLowStock({ isActive: true, stock: 0, reorderLevel: 0 })).toBe(false);
  });
});

describe("signedQty", () => {
  it("SALE เป็นค่าลบ ประเภทอื่นตามค่าเดิม", () => {
    expect(signedQty({ type: "SALE", quantity: 3 })).toBe(-3);
    expect(signedQty({ type: "RECEIPT", quantity: 3 })).toBe(3);
    expect(signedQty({ type: "ADJUSTMENT", quantity: -2 })).toBe(-2);
  });
});

describe("first / pageOf", () => {
  it("first เลือกค่าแรกของ array", () => {
    expect(first(["a", "b"])).toBe("a");
    expect(first("x")).toBe("x");
    expect(first(undefined)).toBeUndefined();
  });

  it("pageOf ใช้ 1 เมื่อค่าไม่ถูกต้อง", () => {
    expect(pageOf({ page: "3" })).toBe(3);
    expect(pageOf({})).toBe(1);
    expect(pageOf({ page: "0" })).toBe(1);
    expect(pageOf({ page: "-2" })).toBe(1);
    expect(pageOf({ page: "1.5" })).toBe(1);
    expect(pageOf({ page: "abc" })).toBe(1);
    expect(pageOf({ page: ["2", "5"] })).toBe(2);
  });
});
