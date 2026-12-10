import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, Field, inputCls, PageHeader } from "@/components/ui";
import { createProduct } from "../actions";

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="เพิ่มสินค้า" />
      <Card className="max-w-xl">
        <ActionForm action={createProduct} className="space-y-4">
          <Field label="SKU">
            <input name="sku" required className={inputCls} />
          </Field>
          <Field label="ชื่อสินค้า">
            <input name="name" required className={inputCls} />
          </Field>
          <Field label="ราคา (บาท)" hint="ทศนิยมไม่เกิน 2 ตำแหน่ง">
            <input name="price" type="number" min={0} step="0.01" required className={inputCls} />
          </Field>
          <Field label="จุดสั่งซื้อซ้ำ (reorder level)" hint="สต็อกเริ่มต้นเป็น 0 รับเข้าได้ที่เมนูสต็อก">
            <input name="reorderLevel" type="number" min={0} step={1} defaultValue={0} className={inputCls} />
          </Field>
          <SubmitButton>บันทึก</SubmitButton>
        </ActionForm>
      </Card>
    </>
  );
}
