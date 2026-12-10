# erp-web

หน้าเว็บ ERP สำหรับใช้งาน **mini-erp API** (โฟลเดอร์ `../mini-erp`) สร้างด้วย Next.js 16 + Tailwind 4

ครอบคลุม: แดชบอร์ด/รายงานสต็อก, สินค้า, ซัพพลายเออร์, ใบสั่งซื้อ (สร้าง/แก้ไขฉบับร่าง/ยืนยัน/ยกเลิก/รับของ), การขาย (สร้าง/ยกเลิก), สต็อก (ประวัติ/รับเข้า/ปรับยอด), แจ้งเตือนสต็อกต่ำ และ audit log

## วิธีทำงาน

- เข้าสู่ระบบด้วย **API key** ของ mini-erp (สร้างได้จากพอร์ทัลของ mini-erp ที่ `/dashboard/keys` หรือ `npm run key:create` ในโฟลเดอร์ mini-erp)
- key ถูกเก็บใน cookie แบบ httpOnly และทุกการเรียก API เกิดจากฝั่งเซิร์ฟเวอร์ของ erp-web เท่านั้น
  (mini-erp ไม่ได้เปิด CORS และ key จะไม่ถูกส่งไปที่ JavaScript ฝั่งเบราว์เซอร์)
- เมนูที่ key ไม่มี scope จะแสดงข้อความ "API key นี้ไม่มีสิทธิ์ใช้งานส่วนนี้"
- ข้อมูลทั้งหมดอยู่ใน tenant ของ key ที่ใช้เข้าสู่ระบบ
- ถ้า key หมดอายุหรือถูกเพิกถอน ระบบจะออกจากระบบให้และพากลับไปหน้าเข้าสู่ระบบ
- ตัวกรองวันที่นับตามเวลาไทย (UTC+7)

## เริ่มใช้งาน

```bash
# 1) เปิด mini-erp ที่พอร์ต 3000 (ดู ../mini-erp/README.md)
cd ../mini-erp && docker compose up -d db && npm run build && npm start

# 2) เปิด erp-web ที่พอร์ต 3001
cd ../erp-web
cp .env.example .env.local      # ปรับ MINI_ERP_API_URL ถ้าจำเป็น
npm install
npm run build && npm start      # หรือ npm run dev
```

เปิด http://localhost:3001 แล้ววาง API key

### ตัวแปรใน `.env.local`

| ตัวแปร | ค่าเริ่มต้น | ความหมาย |
|---|---|---|
| `MINI_ERP_API_URL` | `http://localhost:3000` | URL ของ mini-erp API (ไม่ต้องมี `/` ท้ายสุด) |

## คำสั่ง

| คำสั่ง | ความหมาย |
|---|---|
| `npm run dev` | โหมดพัฒนา (พอร์ต 3001) |
| `npm run build && npm start` | build และรัน production (พอร์ต 3001) |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | รันเทสต์ (vitest) ไม่ต้องเปิด mini-erp |

## ข้อจำกัดที่ควรรู้

- dropdown เลือกสินค้า/ซัพพลายเออร์ โหลดได้สูงสุด 2,000 รายการ และใช้ 1 request ต่อ 100 รายการ
- ถ้า key ไม่มีสิทธิ์อ่านสินค้า/ซัพพลายเออร์ ฟอร์มจะให้กรอก ID เองแทน dropdown
- mini-erp จำกัด request ต่อนาทีต่อ key (ค่าเริ่มต้น 60) แต่ละหน้าใช้หลาย request ถ้าเจอข้อความ "เรียกใช้งานถี่เกินไป" ให้เพิ่ม `RATE_LIMIT_PER_MINUTE` ใน `.env` ของ mini-erp
- การแจ้งเตือน key ใกล้หมดอายุ (ตามเกณฑ์ของ API คือไม่เกิน 14 วัน) อัปเดตตอนเข้าสู่ระบบและตอนบันทึกข้อมูล ถ้า key เพิ่งเข้าช่วง 14 วันระหว่างที่ใช้แค่ดูข้อมูล จะเห็นคำเตือนหลังเข้าสู่ระบบครั้งถัดไป
- โหมด production (`npm start`) ตั้ง cookie แบบ `secure` ถ้าเข้าผ่าน http ที่ไม่ใช่ `localhost` (เช่น IP ในวง LAN) จะเข้าสู่ระบบไม่ได้ ต้องเปิดผ่าน HTTPS
- ใบขายไม่มีข้อมูลลูกค้า เพราะ API ไม่มีเอนทิตีลูกค้า
- ฟิลด์เงินจาก API เป็น string และแสดงผลเป็นเงินบาท
