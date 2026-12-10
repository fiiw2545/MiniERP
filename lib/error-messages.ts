// แปลข้อความ error ของ mini-erp เป็นภาษาไทย (ต้นทางอยู่ใน mini-erp/app/api และ mini-erp/lib/api)
// ข้อความที่ไม่รู้จักจะแสดงตามเดิม โดยมีคำนำหน้าภาษาไทยตาม status

/** API ใช้ code FORBIDDEN ร่วมกันสองกรณี จึงต้องแยกด้วยข้อความ */
export const TENANT_INACTIVE = "Tenant is inactive";

const EXACT: Record<string, string> = {
  "Product not found": "ไม่พบสินค้า",
  "One or more products were not found": "ไม่พบสินค้าบางรายการ",
  "Supplier not found": "ไม่พบซัพพลายเออร์",
  "Purchase order not found": "ไม่พบใบสั่งซื้อ",
  "Purchase order item not found": "ไม่พบรายการในใบสั่งซื้อ",
  "Sales order not found": "ไม่พบใบขาย",
  "Alert not found": "ไม่พบการแจ้งเตือน",
  "SKU already exists": "SKU นี้มีอยู่แล้ว",
  "Supplier code already exists": "รหัสซัพพลายเออร์นี้มีอยู่แล้ว",
  "Supplier is inactive": "ซัพพลายเออร์นี้ถูกปิดใช้งาน",
  "Sales order is already cancelled": "ใบขายนี้ถูกยกเลิกไปแล้ว",
  "Purchase order is not available for receiving": "ใบสั่งซื้อนี้ยังรับของไม่ได้",
  "Only draft purchase orders can be edited": "แก้ไขได้เฉพาะใบสั่งซื้อฉบับร่าง",
  "Only draft purchase orders can be confirmed": "ยืนยันได้เฉพาะใบสั่งซื้อฉบับร่าง",
  "Received quantity cannot exceed ordered quantity": "จำนวนที่รับเกินจำนวนที่สั่ง",
  "Alert is already acknowledged": "การแจ้งเตือนนี้ถูกรับทราบไปแล้ว",
  "Adjustment would make stock negative": "ปรับยอดไม่ได้ เพราะสต็อกจะติดลบ",
  "Adjustment would not change the stock": "ยอดใหม่เท่ากับยอดเดิม ไม่มีอะไรเปลี่ยนแปลง",
  "Resulting stock is too large": "ยอดสต็อกหลังทำรายการสูงเกินกำหนด",
  "Line total is too large": "ยอดรวมของรายการสูงเกินกำหนด",
  "Order total is too large": "ยอดรวมของเอกสารสูงเกินกำหนด",
  "Each product can appear only once in the order": "สินค้าแต่ละรายการใส่ได้บรรทัดเดียว กรุณารวมจำนวน",
  "Each purchase order item can appear only once": "รายการในใบสั่งซื้อซ้ำกัน",
  "Invalid purchase order": "ข้อมูลใบสั่งซื้อไม่ถูกต้อง กรุณาตรวจซัพพลายเออร์ สินค้า จำนวน และต้นทุน",
  "Invalid sale order": "ข้อมูลใบขายไม่ถูกต้อง กรุณาตรวจสินค้าและจำนวน",
  "Invalid receipt data": "ข้อมูลการรับของไม่ถูกต้อง กรุณาตรวจสินค้าและจำนวน",
  "Invalid supplier data": "ข้อมูลซัพพลายเออร์ไม่ถูกต้อง กรุณาตรวจรหัส ชื่อ อีเมล และเบอร์โทร",
  "Invalid product data: price must be >= 0 with at most 2 decimals and 8 integer digits":
    "ข้อมูลสินค้าไม่ถูกต้อง กรุณาตรวจ SKU ชื่อ ราคา (ทศนิยมไม่เกิน 2 ตำแหน่ง) และจุดสั่งซื้อซ้ำ",
  "price must be >= 0 with at most 2 decimals and 8 integer digits":
    "ราคาต้องไม่ติดลบ ทศนิยมไม่เกิน 2 ตำแหน่ง และจำนวนเต็มไม่เกิน 8 หลัก",
  "name must be a non-empty string": "กรุณากรอกชื่อ",
  "email is invalid": "รูปแบบอีเมลไม่ถูกต้อง",
  "reorderLevel must be an integer >= 0": "จุดสั่งซื้อซ้ำต้องเป็นจำนวนเต็มตั้งแต่ 0",
  "Provide productId, a non-empty note, and exactly one of: delta (integer) or newStock (integer >= 0)":
    "กรุณาเลือกสินค้า กรอกเหตุผล และกรอกค่าเป็นจำนวนเต็ม (ยอดใหม่ต้องไม่ติดลบ)",
};

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Insufficient stock for (.+)$/, (m) => `สต็อกของ ${m[1]} ไม่พอ`],
  [/^Product (.+) is inactive$/, (m) => `สินค้า ${m[1]} ถูกปิดใช้งาน`],
  [/^Purchase order with status (\w+) cannot be cancelled$/, () => "ใบสั่งซื้อในสถานะนี้ยกเลิกไม่ได้"],
  [/^(\w+) must be a valid ISO 8601 date$/, (m) => `รูปแบบวันที่ของ ${m[1]} ไม่ถูกต้อง`],
];

const PREFIX: Record<number, string> = {
  400: "ข้อมูลไม่ถูกต้อง",
  404: "ไม่พบข้อมูล",
  409: "ทำรายการไม่ได้",
  500: "mini-erp ทำงานผิดพลาด",
};

export function translateApiMessage(status: number, message: string): string {
  if (Object.hasOwn(EXACT, message)) return EXACT[message];
  for (const [re, to] of PATTERNS) {
    const m = message.match(re);
    if (m) return to(m);
  }
  const prefix = PREFIX[status];
  return prefix ? `${prefix}: ${message}` : message;
}
