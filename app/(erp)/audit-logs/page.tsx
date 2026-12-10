import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { dayEndBkk, dayStartBkk, first, formatDate, pageOf, type SearchParams } from "@/lib/format";
import type { AuditLog } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import { Badge, btnGhostCls, Empty, ErrorBanner, inputCls, Loading, PageHeader, TableWrap, tdCls, thCls } from "@/components/ui";

// ค่าที่ mini-erp บันทึกจริง (API เทียบแบบตรงตัว) ส่วน link คือหน้ารายละเอียดใน erp-web
const ACTIONS = [
  "PRODUCT_CREATED",
  "PRODUCT_UPDATED",
  "SUPPLIER_CREATED",
  "SUPPLIER_UPDATED",
  "PURCHASE_ORDER_CREATED",
  "PURCHASE_ORDER_UPDATED",
  "PURCHASE_ORDER_CONFIRMED",
  "PURCHASE_ORDER_CANCELLED",
  "PURCHASE_ORDER_PARTIALLY_RECEIVED",
  "PURCHASE_ORDER_RECEIVED",
  "SALES_ORDER_CREATED",
  "SALES_ORDER_CANCELLED",
  "STOCK_RECEIPT_RECORDED",
  "STOCK_ADJUSTED",
  "API_KEY_CREATED",
  "API_KEY_ROTATED_IN",
  "API_KEY_ROTATED_OUT",
  "API_KEY_REVOKED",
];

const RESOURCE_PATHS: Record<string, string> = {
  Product: "/products",
  Supplier: "/suppliers",
  PurchaseOrder: "/purchase-orders",
  SalesOrder: "/sales",
};

export default function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="Audit log" />
      <Suspense fallback={<Loading />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const action = first(sp.action) ?? "";
  const resourceType = first(sp.resourceType) ?? "";
  const from = first(sp.from) ?? "";
  const to = first(sp.to) ?? "";
  const res = await tryApi(
    apiFetch<AuditLog[]>("/api/audit-logs", {
      query: {
        action,
        resourceType,
        from: dayStartBkk(from),
        to: dayEndBkk(to),
        page: pageOf(sp),
      },
    }),
  );
  return (
    <>
      <form className="mb-4 flex flex-wrap items-end gap-2">
        <select key={`a-${action}`} name="action" defaultValue={action} className={`${inputCls} w-72`} aria-label="action">
          <option value="">ทุก action</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <select key={`r-${resourceType}`} name="resourceType" defaultValue={resourceType} className={`${inputCls} w-48`} aria-label="resourceType">
          <option value="">ทุกประเภทข้อมูล</option>
          {[...Object.keys(RESOURCE_PATHS), "ApiKey"].map((r) => (
            <option key={r} value={r}>{r}</option>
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
                <th className={thCls}>เวลา</th>
                <th className={thCls}>Client</th>
                <th className={thCls}>Action</th>
                <th className={thCls}>Resource</th>
                <th className={thCls}>Request</th>
                <th className={thCls}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((l) => (
                <tr key={l.id}>
                  <td className={tdCls}>{formatDate(l.createdAt)}</td>
                  <td className={tdCls}>{l.clientName}</td>
                  <td className={tdCls}>{l.action}</td>
                  <td className={tdCls}>{l.resourceType}<ResourceId log={l} /></td>
                  <td className={`${tdCls} font-mono text-xs`}>{l.method} {l.path}</td>
                  <td className={tdCls}>
                    <Badge tone={l.statusCode < 400 ? "green" : "red"}>{l.statusCode}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/audit-logs" searchParams={sp} />
        </>
      )}
    </>
  );
}

function ResourceId({ log }: { log: AuditLog }) {
  if (!log.resourceId) return null;
  const short = log.resourceId.slice(0, 8);
  const base = RESOURCE_PATHS[log.resourceType];
  return (
    <>
      {" · "}
      {base ? (
        <Link href={`${base}/${log.resourceId}`} className="text-blue-600 hover:underline">{short}</Link>
      ) : (
        short
      )}
    </>
  );
}
