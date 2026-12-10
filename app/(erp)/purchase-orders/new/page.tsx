import { Suspense } from "react";
import { tryApi } from "@/lib/api";
import { getProductOptions, getSupplierOptions } from "@/lib/options";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { LineItemsEditor } from "@/components/line-items-editor";
import { Card, Field, inputCls, Loading, OptionsWarning, PageHeader } from "@/components/ui";
import { createPurchaseOrder } from "../actions";

export default function NewPurchaseOrderPage() {
  return (
    <>
      <PageHeader title="สร้างใบสั่งซื้อ" />
      <Suspense fallback={<Loading />}>
        <NewForm />
      </Suspense>
    </>
  );
}

async function NewForm() {
  const [products, suppliers] = await Promise.all([
    tryApi(getProductOptions()),
    tryApi(getSupplierOptions()),
  ]);

  return (
    <Card className="max-w-3xl">
      {!suppliers.ok && <OptionsWarning message={suppliers.message} />}
      {!products.ok && <OptionsWarning message={products.message} />}
      <ActionForm action={createPurchaseOrder} className="space-y-4">
        <Field label="ซัพพลายเออร์">
          {suppliers.ok ? (
            <select name="supplierId" required className={inputCls}>
              <option value="">— เลือกซัพพลายเออร์ —</option>
              {suppliers.value.map((s) => (
                <option key={s.id} value={s.id}>{s.supplierCode} · {s.name}</option>
              ))}
            </select>
          ) : (
            <input name="supplierId" required placeholder="Supplier ID" className={inputCls} />
          )}
        </Field>
        <LineItemsEditor products={products.ok ? products.value : null} withCost />
        <Field label="หมายเหตุ">
          <textarea name="note" rows={2} className={inputCls} />
        </Field>
        <SubmitButton>สร้างใบสั่งซื้อ (ฉบับร่าง)</SubmitButton>
      </ActionForm>
    </Card>
  );
}
