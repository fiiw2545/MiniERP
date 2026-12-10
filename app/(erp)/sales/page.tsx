import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { first, formatDate, formatMoney, pageOf, STATUS, type SearchParams } from "@/lib/format";
import type { SalesOrder } from "@/lib/types";
import { btnCls, btnGhostCls, Empty, ErrorBanner, inputCls, Loading, PageHeader, StatusBadge, TableWrap, tdCls, thCls } from "@/components/ui";
import { Pagination } from "@/components/pagination";

export default function SalesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="การขาย">
        <Link href="/sales/new" className={btnCls}>
          + สร้างใบขาย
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
  const res = await tryApi(
    apiFetch<SalesOrder[]>("/api/sales/orders", { query: { status, page: pageOf(sp) } }),
  );
  return (
    <>
      <form className="mb-4 flex flex-wrap gap-2">
        <select name="status" defaultValue={status} className={`${inputCls} w-48`}>
          <option value="">ทุกสถานะ</option>
          {(["COMPLETED", "CANCELLED"] as const).map((s) => (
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
                <th className={thCls}>สถานะ</th>
                <th className={`${thCls} text-right`}>รายการ</th>
                <th className={`${thCls} text-right`}>ยอดรวม</th>
                <th className={thCls}>วันที่</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className={tdCls}>
                    <Link href={`/sales/${o.id}`} className="text-blue-600 hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className={tdCls}><StatusBadge status={o.status} /></td>
                  <td className={`${tdCls} text-right`}>{o.items.length}</td>
                  <td className={`${tdCls} text-right`}>{formatMoney(o.total)}</td>
                  <td className={tdCls}>{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/sales" searchParams={sp} />
        </>
      )}
    </>
  );
}
