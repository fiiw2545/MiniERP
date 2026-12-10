import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { first, formatDate, formatMoney, pageOf, PO_STATUSES, STATUS, type SearchParams } from "@/lib/format";
import type { PurchaseOrder } from "@/lib/types";
import { getSupplierOptions } from "@/lib/options";
import { btnCls, btnGhostCls, Empty, ErrorBanner, FilterChip, inputCls, Loading, PageHeader, StatusBadge, TableWrap, tdCls, thCls } from "@/components/ui";
import { Pagination } from "@/components/pagination";

export default function PurchaseOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="ใบสั่งซื้อ">
        <Link href="/purchase-orders/new" className={btnCls}>
          + สร้างใบสั่งซื้อ
        </Link>
      </PageHeader>
      <Suspense fallback={<Loading />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const status = first(sp.status) ?? "";
  const supplierId = first(sp.supplierId) ?? "";
  const [res, suppliers] = await Promise.all([
    tryApi(
      apiFetch<PurchaseOrder[]>("/api/purchase-orders", {
        query: { status, supplierId, page: pageOf(sp) },
      }),
    ),
    tryApi(getSupplierOptions({ includeInactive: true })),
  ]);
  return (
    <>
      {supplierId && !suppliers.ok && (
        <FilterChip label="กรองตามซัพพลายเออร์ที่เลือก" clearHref="/purchase-orders" />
      )}
      <form key={supplierId} className="mb-4 flex flex-wrap gap-2">
        {suppliers.ok ? (
          <select name="supplierId" defaultValue={supplierId} className={`${inputCls} w-64`} aria-label="ซัพพลายเออร์">
            <option value="">ทุกซัพพลายเออร์</option>
            {suppliers.value.map((s) => (
              <option key={s.id} value={s.id}>{s.supplierCode} · {s.name}</option>
            ))}
          </select>
        ) : (
          supplierId && <input type="hidden" name="supplierId" value={supplierId} />
        )}
        <select name="status" defaultValue={status} className={`${inputCls} w-48`}>
          <option value="">ทุกสถานะ</option>
          {PO_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS[s].label}</option>
          ))}
        </select>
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
                <th className={thCls}>เลขที่</th>
                <th className={thCls}>ซัพพลายเออร์</th>
                <th className={thCls}>สถานะ</th>
                <th className={`${thCls} text-right`}>ยอดรวม</th>
                <th className={thCls}>สร้างเมื่อ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50">
                  <td className={tdCls}>
                    <Link href={`/purchase-orders/${po.id}`} className="text-blue-600 hover:underline">
                      {po.orderNumber}
                    </Link>
                  </td>
                  <td className={tdCls}>{po.supplier.name}</td>
                  <td className={tdCls}><StatusBadge status={po.status} /></td>
                  <td className={`${tdCls} text-right`}>{formatMoney(po.total)}</td>
                  <td className={tdCls}>{formatDate(po.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/purchase-orders" searchParams={sp} />
        </>
      )}
    </>
  );
}
