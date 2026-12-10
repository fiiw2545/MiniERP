import Link from "next/link";
import { btnCls } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-md text-center">
        <p className="mb-2 text-5xl font-bold text-slate-300">404</p>
        <h1 className="mb-2 text-xl font-semibold text-slate-900">ไม่พบหน้าที่ต้องการ</h1>
        <p className="mb-6 text-sm text-slate-600">ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายไปแล้ว</p>
        <Link href="/" className={btnCls}>
          กลับหน้าแรก
        </Link>
      </div>
    </main>
  );
}
