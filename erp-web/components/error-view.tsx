"use client";

import { useEffect } from "react";
import Link from "next/link";
import { btnCls, btnGhostCls } from "./ui";

/** หน้าจอแสดงเมื่อเกิดข้อผิดพลาดที่ไม่คาดคิด (ใช้ใน error.tsx) */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;

  return (
    <div role="alert" className="mx-auto max-w-lg rounded-lg border border-red-200 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-red-700">เกิดข้อผิดพลาดที่ไม่คาดคิด</h2>
      <p className="mb-4 text-sm text-slate-600">
        ไม่สามารถแสดงหน้านี้ได้ ลองใหม่อีกครั้ง หากยังไม่ได้ให้แจ้งผู้ดูแลระบบ
        {digest && (
          <>
            {" "}พร้อมรหัสอ้างอิง <code className="rounded bg-slate-100 px-1">{digest}</code>
          </>
        )}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => retry()} className={btnCls}>
          ลองใหม่
        </button>
        <Link href="/" className={btnGhostCls}>
          กลับหน้าแรก
        </Link>
      </div>
    </div>
  );
}
