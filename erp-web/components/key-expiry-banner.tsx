import { keyExpiresInDays } from "@/lib/key-expiry";

/** เตือนเมื่อ API key ใกล้หมดอายุ (ข้อมูลมาจากการเรียก API ตอน login และตอนบันทึกข้อมูล) */
export async function KeyExpiryBanner() {
  // ไม่ตั้งเกณฑ์ซ้ำที่นี่: API ส่ง header มาเฉพาะเมื่อถึงเกณฑ์เตือนของมันแล้ว (14 วัน)
  const days = await keyExpiresInDays();
  if (days === undefined) return null;
  return (
    <div role="status" className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      API key นี้จะหมดอายุภายใน {days} วัน กรุณาสร้างหรือหมุน key ใหม่จากพอร์ทัลของ mini-erp
    </div>
  );
}
