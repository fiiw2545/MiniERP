import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, Field, inputCls, PageHeader } from "@/components/ui";
import { createSupplier } from "../actions";

export default function NewSupplierPage() {
  return (
    <>
      <PageHeader title="เพิ่มซัพพลายเออร์" />
      <Card className="max-w-xl">
        <ActionForm action={createSupplier} className="space-y-4">
          <Field label="รหัสซัพพลายเออร์">
            <input name="supplierCode" required className={inputCls} />
          </Field>
          <Field label="ชื่อ">
            <input name="name" required className={inputCls} />
          </Field>
          <Field label="อีเมล">
            <input name="email" type="email" className={inputCls} />
          </Field>
          <Field label="โทรศัพท์">
            <input name="phone" className={inputCls} />
          </Field>
          <SubmitButton>บันทึก</SubmitButton>
        </ActionForm>
      </Card>
    </>
  );
}
