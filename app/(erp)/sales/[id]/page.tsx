import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { SalesOrder } from "@/lib/types";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Card, ErrorBanner, Field, inputCls, Loading, PageHeader, StatusBadge, TableWrap, tdCls, thCls } from "@/components/ui";
import { cancelSale } from "../actions";

export default function SaleDetailPage({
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
  const res = await tryApi(apiFetch<SalesOrder>(`/api/sales/orders/${id}`));
  if (!res.ok) return <ErrorBanner message={res.message} />;
  const o = res.value.data;
  return (
    <>
      <PageHeader title={o.orderNumber}>
        <StatusBadge status={o.status} />
      </PageHeader>
      <div className="space-y-6">
        <Card>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">ยอดรวม</dt><dd>{formatMoney(o.total)}</dd></div>
            <div><dt className="text-slate-500">วันที่</dt><dd>{formatDate(o.createdAt)}</dd></div>
            {o.cancelledAt && (
              <div><dt className="text-slate-500">ยกเลิกเมื่อ</dt><dd>{formatDate(o.cancelledAt)}</dd></div>
            )}
            <div className="sm:col-span-3"><dt className="text-slate-500">หมายเหตุ</dt><dd className="whitespace-pre-wrap">{o.note || "-"}</dd></div>
          </dl>
        </Card>
        <Card title="รายการสินค้า">
          <TableWrap>
            <thead className="bg-slate-50">
              <tr>
                <th className={thCls}>สินค้า</th>
                <th className={`${thCls} text-right`}>จำนวน</th>
                <th className={`${thCls} text-right`}>ราคา/หน่วย</th>
                <th className={`${thCls} text-right`}>รวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {o.items.map((it) => (
                <tr key={it.id}>
                  <td className={tdCls}>{it.sku} · {it.productName}</td>
                  <td className={`${tdCls} text-right`}>{it.quantity}</td>
                  <td className={`${tdCls} text-right`}>{formatMoney(it.unitPrice)}</td>
                  <td className={`${tdCls} text-right`}>{formatMoney(it.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
        {o.status === "COMPLETED" && (
          <Card title="ยกเลิกใบขาย">
            <ActionForm
              action={cancelSale.bind(null, o.id)}
              className="space-y-3"
              confirm="ยกเลิกใบขายนี้? สต็อกจะถูกคืนเข้าระบบ"
            >
              <Field label="เหตุผล (ไม่บังคับ)">
                <input name="reason" className={inputCls} />
              </Field>
              <SubmitButton variant="danger">ยกเลิกใบขาย</SubmitButton>
            </ActionForm>
          </Card>
        )}
      </div>
    </>
  );
}
