import { describe, expect, it } from "vitest";
import { translateApiMessage } from "@/lib/error-messages";

describe("translateApiMessage", () => {
  it("แปลข้อความที่รู้จักแบบตรงตัว", () => {
    expect(translateApiMessage(404, "Product not found")).toBe("ไม่พบสินค้า");
    expect(translateApiMessage(409, "SKU already exists")).toBe("SKU นี้มีอยู่แล้ว");
  });

  it("แปลข้อความตามรูปแบบ", () => {
    expect(translateApiMessage(409, "Insufficient stock for SKU-1")).toBe("สต็อกของ SKU-1 ไม่พอ");
    expect(translateApiMessage(400, "Product P-9 is inactive")).toBe("สินค้า P-9 ถูกปิดใช้งาน");
    expect(translateApiMessage(400, "from must be a valid ISO 8601 date")).toBe(
      "รูปแบบวันที่ของ from ไม่ถูกต้อง",
    );
  });

  it("ข้อความที่ไม่รู้จัก: เติมคำนำหน้าตาม status", () => {
    expect(translateApiMessage(400, "Something odd")).toBe("ข้อมูลไม่ถูกต้อง: Something odd");
    expect(translateApiMessage(500, "boom")).toBe("mini-erp ทำงานผิดพลาด: boom");
  });

  it("status ที่ไม่มีคำนำหน้า แสดงข้อความเดิม", () => {
    expect(translateApiMessage(418, "teapot")).toBe("teapot");
  });

  it("ไม่หลงไปจับชื่อ property ของ Object", () => {
    expect(translateApiMessage(400, "toString")).toBe("ข้อมูลไม่ถูกต้อง: toString");
  });
});
