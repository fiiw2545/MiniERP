import { Suspense } from "react";
import { tryApi } from "@/lib/api";
import { getProductOptions } from "@/lib/options";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { LineItemsEditor } from "@/components/line-items-editor";
import { Card, Field, inputCls, Loading, OptionsWarning, PageHeader } from "@/components/ui";
import { createSale } from "../actions";

export default function NewSalePage() {
  return (
    <>
      <PageHeader title="สร้างใบขาย" />
      <Suspense fallback={<Loading />}>
        <NewForm />
      </Suspense>
    </>
  );
}

async function NewForm() {
  const products = await tryApi(getProductOptions());
  return (
    <Card className="max-w-3xl">
      {!products.ok && <OptionsWarning message={products.message} />}
      <ActionForm action={createSale} className="space-y-4">
        <LineItemsEditor products={products.ok ? products.value : null} withCost={false} />
        <p className="text-xs text-slate-500">ราคาต่อหน่วยใช้ราคาปัจจุบันของสินค้า และตัดสต็อกทันทีเมื่อบันทึก</p>
        <Field label="หมายเหตุ">
          <textarea name="note" rows={2} className={inputCls} />
        </Field>
        <SubmitButton>บันทึกการขาย</SubmitButton>
      </ActionForm>
    </Card>
  );
}
