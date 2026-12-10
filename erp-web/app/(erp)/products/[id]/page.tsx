import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { formatDate, signedQty } from "@/lib/format";
import type { Product, StockMovement } from "@/lib/types";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, Empty, ErrorBanner, Field, inputCls, Loading, PageHeader, StatusBadge, TableWrap, tdCls, thCls, SignedQty } from "@/components/ui";
import { updateProduct } from "../actions";

export default function ProductDetailPage({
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
  const [pRes, mRes] = await Promise.all([
    tryApi(apiFetch<Product>(`/api/products/${id}`)),
    tryApi(apiFetch<StockMovement[]>("/api/stock/movements", { query: { productId: id, limit: 20 } })),
  ]);
  if (!pRes.ok) {
    return <ErrorBanner message={pRes.message} />;
  }
  const p = pRes.value.data;

  return (
    <>
      <PageHeader title={`${p.sku} · ${p.name}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="ข้อมูลสินค้า">
          <p className="mb-3 text-sm text-slate-600">
            คงเหลือ <b>{p.stock}</b> หน่วย (แก้ไขยอดผ่านเมนูสต็อก)
          </p>
          <ActionForm action={updateProduct.bind(null, p.id)} className="space-y-4">
            <Field label="ชื่อสินค้า">
              <input name="name" defaultValue={p.name} required className={inputCls} />
            </Field>
            <Field label="ราคา (บาท)">
              <input name="price" type="number" min={0} step="0.01" defaultValue={p.price} required className={inputCls} />
            </Field>
            <Field label="จุดสั่งซื้อซ้ำ">
              <input name="reorderLevel" type="number" min={0} step={1} defaultValue={p.reorderLevel} required className={inputCls} />
            </Field>
            <Field label="สถานะ">
              <select key={String(p.isActive)} name="isActive" defaultValue={String(p.isActive)} className={inputCls}>
                <option value="true">ใช้งาน</option>
                <option value="false">ปิดใช้งาน</option>
              </select>
            </Field>
            <SubmitButton>บันทึกการแก้ไข</SubmitButton>
          </ActionForm>
        </Card>
        <Card title="ความเคลื่อนไหวสต็อกล่าสุด">
          <p className="mb-3 text-sm">
            <Link href={`/stock?productId=${p.id}`} className="text-blue-600 hover:underline">
              ดูความเคลื่อนไหวทั้งหมด →
            </Link>
          </p>
          {!mRes.ok ? (
            <ErrorBanner message={mRes.message} />
          ) : mRes.value.data.length === 0 ? (
            <Empty />
          ) : (
            <TableWrap>
              <thead className="bg-slate-50">
                <tr>
                  <th className={thCls}>วันที่</th>
                  <th className={thCls}>ประเภท</th>
                  <th className={`${thCls} text-right`}>จำนวน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mRes.value.data.map((m) => (
                  <tr key={m.id}>
                    <td className={tdCls}>{formatDate(m.createdAt)}</td>
                    <td className={tdCls}><StatusBadge status={m.type} /></td>
                    <td className={`${tdCls} text-right`}><SignedQty value={signedQty(m)} /></td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Card>
      </div>
    </>
  );
}
