const money = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
});

export function formatMoney(v: string | number): string {
  return money.format(Number(v));
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(new Date(iso));
}

// <input type="date"> ให้ค่า YYYY-MM-DD ซึ่ง API จะตีความเป็นเที่ยงคืน UTC
// จึงต้องแปลงเป็นต้นวัน/สิ้นวันตามเวลาไทยก่อนส่ง
export function dayStartBkk(d: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+07:00` : d;
}

export function dayEndBkk(d: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T23:59:59.999+07:00` : d;
}

/** กฎเดียวกับระบบแจ้งเตือนของ mini-erp (reorderLevel 0 = ไม่ได้ตั้งระดับ) */
export function isLowStock(p: {
  isActive: boolean;
  stock: number;
  reorderLevel: number;
}): boolean {
  return p.isActive && p.reorderLevel > 0 && p.stock <= p.reorderLevel;
}

/** จำนวนที่มีผลต่อสต็อก: API เก็บ SALE เป็นค่าบวก ส่วน ADJUSTMENT มีเครื่องหมายอยู่แล้ว */
export function signedQty(m: { type: string; quantity: number }): number {
  return m.type === "SALE" ? -m.quantity : m.quantity;
}

type Tone = "gray" | "blue" | "amber" | "green" | "red";

export const STATUS: Record<string, { label: string; tone: Tone }> = {
  DRAFT: { label: "ฉบับร่าง", tone: "gray" },
  ORDERED: { label: "สั่งซื้อแล้ว", tone: "blue" },
  PARTIALLY_RECEIVED: { label: "รับของบางส่วน", tone: "amber" },
  RECEIVED: { label: "รับครบแล้ว", tone: "green" },
  CANCELLED: { label: "ยกเลิก", tone: "red" },
  COMPLETED: { label: "สำเร็จ", tone: "green" },
  RECEIPT: { label: "รับเข้า", tone: "green" },
  SALE: { label: "ขายออก", tone: "blue" },
  ADJUSTMENT: { label: "ปรับยอด", tone: "amber" },
  RETURN: { label: "รับคืน", tone: "gray" },
};

export const PO_STATUSES = [
  "DRAFT",
  "ORDERED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CANCELLED",
] as const;
export const MOVEMENT_TYPES = ["RECEIPT", "SALE", "ADJUSTMENT", "RETURN"] as const;

export type SearchParams = Record<string, string | string[] | undefined>;

export function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** อ่านหมายเลขหน้าจาก ?page= (ค่าไม่ถูกต้องให้ใช้ 1) */
export function pageOf(sp: SearchParams): number {
  const n = Number(first(sp.page));
  return Number.isInteger(n) && n >= 1 ? n : 1;
}
