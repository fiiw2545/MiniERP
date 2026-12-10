"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { btnCls, btnDangerCls, btnGhostCls } from "./ui";

type ActionState = { error?: string; message?: string };

export function SubmitButton({
  children,
  variant = "primary",
}: {
  children: ReactNode;
  variant?: "primary" | "danger" | "ghost";
}) {
  const { pending } = useFormStatus();
  const cls =
    variant === "danger" ? btnDangerCls : variant === "ghost" ? btnGhostCls : btnCls;
  return (
    <button type="submit" disabled={pending} className={cls}>
      {pending ? "กำลังดำเนินการ…" : children}
    </button>
  );
}

/** ฟอร์มที่เรียก Server Action และแสดงข้อความผิดพลาด/สำเร็จจาก API */
export function ActionForm({
  action,
  children,
  className,
  confirm,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, {} as ActionState);
  return (
    <form
      action={formAction}
      className={className}
      // React 19 รีเซ็ตฟอร์มหลัง action ทุกครั้ง ถ้า action คืน error ต้องคงค่าที่ผู้ใช้กรอกไว้
      onReset={(e) => {
        if (state.error) e.preventDefault();
      }}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {state.error && (
        <div
          role="alert"
          className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}
      {state.message && !state.error && (
        <div className="mb-3 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.message}
        </div>
      )}
      {children}
    </form>
  );
}
