import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { first, formatDate, pageOf, type SearchParams } from "@/lib/format";
import type { LowStockAlert } from "@/lib/types";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Pagination } from "@/components/pagination";
import { Badge, Empty, ErrorBanner, Loading, PageHeader, TableWrap, tdCls, thCls } from "@/components/ui";
import { acknowledgeAlert } from "./actions";

const TABS = [
  { value: "open", label: "ยังไม่รับทราบ" },
  { value: "acknowledged", label: "รับทราบแล้ว" },
  { value: "all", label: "ทั้งหมด" },
];

export default function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="แจ้งเตือนสต็อกต่ำ" />
      <Suspense fallback={<Loading />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const status = TABS.some((t) => t.value === first(sp.status)) ? first(sp.status)! : "open";
  const res = await tryApi(
    apiFetch<LowStockAlert[]>("/api/alerts/low-stock", { query: { status, page: pageOf(sp) } }),
  );
  return (
    <>
      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/alerts?status=${t.value}`}
            className={`rounded-md px-3 py-1.5 text-sm ${
              status === t.value ? "bg-blue-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {!res.ok ? (
        <ErrorBanner message={res.message} />
      ) : res.value.data.length === 0 ? (
        <Empty>ไม่มีการแจ้งเตือน</Empty>
      ) : (
        <>
          <TableWrap>
            <thead className="bg-slate-50">
              <tr>
                <th className={thCls}>สินค้า</th>
                <th className={`${thCls} text-right`}>สต็อกตอนแจ้ง</th>
                <th className={`${thCls} text-right`}>สต็อกปัจจุบัน</th>
                <th className={`${thCls} text-right`}>จุดสั่งซ้ำ</th>
                <th className={thCls}>แจ้งเมื่อ</th>
                <th className={thCls}>สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((a) => (
                <tr key={a.id}>
                  <td className={tdCls}>
                    <Link href={`/products/${a.product.id}`} className="text-blue-600 hover:underline">
                      {a.product.sku} · {a.product.name}
                    </Link>
                  </td>
                  <td className={`${tdCls} text-right`}>{a.stock}</td>
                  <td className={`${tdCls} text-right`}>{a.product.stock}</td>
                  <td className={`${tdCls} text-right`}>{a.reorderLevel}</td>
                  <td className={tdCls}>{formatDate(a.createdAt)}</td>
                  <td className={tdCls}>
                    {a.acknowledgedAt ? (
                      <Badge tone="gray">รับทราบ {formatDate(a.acknowledgedAt)}</Badge>
                    ) : (
                      <ActionForm action={acknowledgeAlert.bind(null, a.id)}>
                        <SubmitButton variant="ghost">รับทราบ</SubmitButton>
                      </ActionForm>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/alerts" searchParams={sp} />
        </>
      )}
    </>
  );
}
