import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { dayEndBkk, dayStartBkk, first, formatDate, MOVEMENT_TYPES, pageOf, signedQty, STATUS, type SearchParams } from "@/lib/format";
import type { StockMovement } from "@/lib/types";
import { getProductOptions } from "@/lib/options";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Pagination } from "@/components/pagination";
import { btnGhostCls, Card, Empty, ErrorBanner, Field, FilterChip, inputCls, Loading, OptionsWarning, PageHeader, SignedQty, StatusBadge, TableWrap, tdCls, thCls } from "@/components/ui";
import { adjustStock, receiveStock } from "./actions";

export default function StockPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="สต็อก" />
      <Suspense fallback={<Loading />}>
        <Forms />
      </Suspense>
      <h2 className="mb-3 mt-8 text-lg font-semibold">ประวัติความเคลื่อนไหว</h2>
      <Suspense fallback={<Loading />}>
        <Movements searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Forms() {
  const products = await tryApi(getProductOptions({ includeInactive: true }));
  const select = products.ok ? (
    <select name="productId" required className={inputCls}>
      <option value="">— เลือกสินค้า —</option>
      {products.value.map((p) => (
        <option key={p.id} value={p.id}>{p.sku} · {p.name}</option>
      ))}
    </select>
  ) : (
    <input name="productId" required placeholder="Product ID" className={inputCls} />
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {!products.ok && (
        <div className="lg:col-span-2">
          <OptionsWarning message={products.message} />
        </div>
      )}
      <Card title="รับสินค้าเข้า">
        <ActionForm action={receiveStock} className="space-y-3">
          <Field label="สินค้า">{select}</Field>
          <Field label="จำนวน">
            <input name="quantity" type="number" min={1} step={1} required className={inputCls} />
          </Field>
          <Field label="หมายเหตุ">
            <input name="note" className={inputCls} />
          </Field>
          <SubmitButton>บันทึกรับเข้า</SubmitButton>
        </ActionForm>
      </Card>
      <Card title="ปรับยอดสต็อก">
        <ActionForm action={adjustStock} className="space-y-3">
          <Field label="สินค้า">{select}</Field>
          <div className="flex gap-2">
            <Field label="วิธีปรับ">
              <select name="mode" className={inputCls}>
                <option value="delta">เพิ่ม/ลดจำนวน (+/−)</option>
                <option value="newStock">กำหนดยอดใหม่</option>
              </select>
            </Field>
            <Field label="ค่า">
              <input name="value" type="number" step={1} required className={inputCls} />
            </Field>
          </div>
          <Field label="เหตุผล (จำเป็น)">
            <input name="note" required className={inputCls} />
          </Field>
          <SubmitButton>ปรับยอด</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}

async function Movements({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const type = first(sp.type) ?? "";
  const from = first(sp.from) ?? "";
  const to = first(sp.to) ?? "";
  const productId = first(sp.productId) ?? "";
  const [res, products] = await Promise.all([
    tryApi(
      apiFetch<StockMovement[]>("/api/stock/movements", {
        query: {
          type,
          from: dayStartBkk(from),
          to: dayEndBkk(to),
          productId,
          page: pageOf(sp),
        },
      }),
    ),
    tryApi(getProductOptions({ includeInactive: true })),
  ]);
  return (
    <>
      {productId && !products.ok && (
        <FilterChip label="กรองตามสินค้าที่เลือก" clearHref="/stock" />
      )}
      <form key={productId} className="mb-4 flex flex-wrap items-end gap-2">
        {products.ok ? (
          <select name="productId" defaultValue={productId} className={`${inputCls} w-64`} aria-label="สินค้า">
            <option value="">ทุกสินค้า</option>
            {products.value.map((p) => (
              <option key={p.id} value={p.id}>{p.sku} · {p.name}</option>
            ))}
          </select>
        ) : (
          productId && <input type="hidden" name="productId" value={productId} />
        )}
        <select name="type" defaultValue={type} className={`${inputCls} w-44`}>
          <option value="">ทุกประเภท</option>
          {MOVEMENT_TYPES.map((t) => (
            <option key={t} value={t}>{STATUS[t].label}</option>
          ))}
        </select>
        <input name="from" type="date" defaultValue={from} className={`${inputCls} w-44`} aria-label="ตั้งแต่วันที่" />
        <input name="to" type="date" defaultValue={to} className={`${inputCls} w-44`} aria-label="ถึงวันที่" />
        <button className={btnGhostCls}>กรอง</button>
      </form>
      {!res.ok ? (
        <ErrorBanner message={res.message} />
      ) : res.value.data.length === 0 ? (
        <Empty />
      ) : (
        <>
          <TableWrap>
            <thead className="bg-slate-50">
              <tr>
                <th className={thCls}>วันที่</th>
                <th className={thCls}>สินค้า</th>
                <th className={thCls}>ประเภท</th>
                <th className={`${thCls} text-right`}>จำนวน</th>
                <th className={thCls}>เอกสาร</th>
                <th className={thCls}>หมายเหตุ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((m) => (
                <tr key={m.id}>
                  <td className={tdCls}>{formatDate(m.createdAt)}</td>
                  <td className={tdCls}>{m.product.sku} · {m.product.name}</td>
                  <td className={tdCls}><StatusBadge status={m.type} /></td>
                  <td className={`${tdCls} text-right`}><SignedQty value={signedQty(m)} /></td>
                  <td className={tdCls}><SourceLink m={m} /></td>
                  <td className={tdCls}>{m.note ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/stock" searchParams={sp} />
        </>
      )}
    </>
  );
}

function SourceLink({ m }: { m: StockMovement }) {
  const cls = "text-blue-600 hover:underline";
  if (m.salesOrderId)
    return <Link href={`/sales/${m.salesOrderId}`} className={cls}>ใบขาย</Link>;
  if (m.purchaseOrderId)
    return <Link href={`/purchase-orders/${m.purchaseOrderId}`} className={cls}>ใบสั่งซื้อ</Link>;
  return <>-</>;
}
