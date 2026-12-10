"use client"; // ใช้แทน root layout เมื่อ layout พัง จึงต้องมี <html> และ <body> เอง

import "./globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="th">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
        <title>เกิดข้อผิดพลาด · Mini ERP</title>
        <div className="max-w-md text-center">
          <h1 className="mb-2 text-xl font-semibold">ระบบขัดข้อง</h1>
          <p className="mb-6 text-sm text-slate-600">เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง</p>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            ลองใหม่
          </button>
        </div>
      </body>
    </html>
  );
}
