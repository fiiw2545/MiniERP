"use client";

import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field, inputCls } from "@/components/ui";
import { loginAction } from "./actions";

export function LoginForm() {
  return (
    <ActionForm action={loginAction} className="space-y-4">
      <Field label="API key">
        <input
          name="apiKey"
          type="password"
          autoComplete="off"
          required
          placeholder="erp_dev_…"
          className={inputCls}
        />
      </Field>
      <SubmitButton>เข้าสู่ระบบ</SubmitButton>
    </ActionForm>
  );
}
