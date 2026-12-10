import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import type { Supplier } from "@/lib/types";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { btnGhostCls, Card, ErrorBanner, Field, inputCls, Loading, PageHeader } from "@/components/ui";
import { updateSupplier } from "../actions";

export default function SupplierDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await tryApi(apiFetch<Supplier>(`/api/suppliers/${id}`));
  if (!res.ok) return <ErrorBanner message={res.message} />;
  const s = res.value.data;
  return (
    <>
      <PageHeader title={`${s.supplierCode} · ${s.name}`}>
        <Link href={`/purchase-orders?supplierId=${s.id}`} className={btnGhostCls}>
          ใบสั่งซื้อของซัพพลายเออร์นี้
        </Link>
      </PageHeader>
      <Card className="max-w-xl">
        <ActionForm action={updateSupplier.bind(null, s.id)} className="space-y-4">
          <Field label="ชื่อ">
            <input name="name" defaultValue={s.name} required className={inputCls} />
          </Field>
          <Field label="อีเมล" hint="เว้นว่างเพื่อล้างค่า">
            <input name="email" type="email" defaultValue={s.email ?? ""} className={inputCls} />
          </Field>
          <Field label="โทรศัพท์" hint="เว้นว่างเพื่อล้างค่า">
            <input name="phone" defaultValue={s.phone ?? ""} className={inputCls} />
          </Field>
          <Field label="สถานะ">
            <select key={String(s.isActive)} name="isActive" defaultValue={String(s.isActive)} className={inputCls}>
              <option value="true">ใช้งาน</option>
              <option value="false">ปิดใช้งาน</option>
            </select>
          </Field>
          <SubmitButton>บันทึกการแก้ไข</SubmitButton>
        </ActionForm>
      </Card>
    </>
  );
}
