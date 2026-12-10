import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { PurchaseOrder } from "@/lib/types";
import { getProductOptions, getSupplierOptions } from "@/lib/options";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { LineItemsEditor } from "@/components/line-items-editor";
import { Card, ErrorBanner, Field, inputCls, Loading, OptionsWarning, PageHeader, StatusBadge, TableWrap, tdCls, thCls } from "@/components/ui";
import { cancelPurchaseOrder, confirmPurchaseOrder, receivePurchaseOrder, updatePurchaseOrder } from "../actions";

export default function PurchaseOrderDetailPage({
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
  const res = await tryApi(apiFetch<PurchaseOrder>(`/api/purchase-orders/${id}`));
  if (!res.ok) return <ErrorBanner message={res.message} />;
  const po = res.value.data;
  const canReceive = po.status === "ORDERED" || po.status === "PARTIALLY_RECEIVED";

  return (
    <>
      <PageHeader title={po.orderNumber}>
        <StatusBadge status={po.status} />
        {po.status === "DRAFT" && (
          <ActionForm action={confirmPurchaseOrder.bind(null, po.id)} confirm="ยืนยันใบสั่งซื้อนี้? หลังยืนยันจะแก้ไขรายการไม่ได้">
            <SubmitButton>ยืนยันใบสั่งซื้อ</SubmitButton>
          </ActionForm>
        )}
        {(po.status === "DRAFT" || po.status === "ORDERED") && (
          <ActionForm action={cancelPurchaseOrder.bind(null, po.id)} confirm="ยกเลิกใบสั่งซื้อนี้?">
            <SubmitButton variant="danger">ยกเลิก</SubmitButton>
          </ActionForm>
        )}
      </PageHeader>

      <div className="space-y-6">
        <Card>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">ซัพพลายเออร์</dt><dd>{po.supplier.supplierCode} · {po.supplier.name}</dd></div>
            <div><dt className="text-slate-500">ยอดรวม</dt><dd>{formatMoney(po.total)}</dd></div>
            <div><dt className="text-slate-500">สร้างเมื่อ</dt><dd>{formatDate(po.createdAt)}</dd></div>
            <div className="sm:col-span-3"><dt className="text-slate-500">หมายเหตุ</dt><dd className="whitespace-pre-wrap">{po.note || "-"}</dd></div>
          </dl>
        </Card>

        <Card title="รายการสินค้า">
          {canReceive ? (
            <ActionForm action={receivePurchaseOrder.bind(null, po.id)} className="space-y-4">
              <TableWrap>
                <ItemsHead extra="รับครั้งนี้" />
                <tbody className="divide-y divide-slate-100">
                  {po.items.map((it) => {
                    const remaining = it.quantity - it.receivedQuantity;
                    return (
                      <tr key={it.id}>
                        <ItemCells it={it} />
                        <td className={tdCls}>
                          <input
                            name={`qty_${it.id}`}
                            type="number"
                            min={0}
                            max={remaining}
                            step={1}
                            defaultValue={0}
                            disabled={remaining === 0}
                            className={`${inputCls} w-24`}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
              <Field label="หมายเหตุการรับของ">
                <input name="note" className={inputCls} />
              </Field>
              <SubmitButton>บันทึกการรับของ</SubmitButton>
            </ActionForm>
          ) : (
            <TableWrap>
              <ItemsHead />
              <tbody className="divide-y divide-slate-100">
                {po.items.map((it) => (
                  <tr key={it.id}><ItemCells it={it} /></tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Card>

        {po.status === "DRAFT" && (
          <Suspense fallback={<Loading />}>
            <EditDraft po={po} />
          </Suspense>
        )}
      </div>
    </>
  );
}

function ItemsHead({ extra }: { extra?: string }) {
  return (
    <thead className="bg-slate-50">
      <tr>
        <th className={thCls}>สินค้า</th>
        <th className={`${thCls} text-right`}>สั่ง</th>
        <th className={`${thCls} text-right`}>รับแล้ว</th>
        <th className={`${thCls} text-right`}>ต้นทุน/หน่วย</th>
        <th className={`${thCls} text-right`}>รวม</th>
        {extra && <th className={thCls}>{extra}</th>}
      </tr>
    </thead>
  );
}

function ItemCells({ it }: { it: PurchaseOrder["items"][number] }) {
  return (
    <>
      <td className={tdCls}>{it.product.sku} · {it.product.name}</td>
      <td className={`${tdCls} text-right`}>{it.quantity}</td>
      <td className={`${tdCls} text-right`}>{it.receivedQuantity}</td>
      <td className={`${tdCls} text-right`}>{formatMoney(it.unitCost)}</td>
      <td className={`${tdCls} text-right`}>{formatMoney(it.lineTotal)}</td>
    </>
  );
}

async function EditDraft({ po }: { po: PurchaseOrder }) {
  const [products, suppliers] = await Promise.all([
    tryApi(getProductOptions()),
    tryApi(getSupplierOptions()),
  ]);

  // ค่าปัจจุบันของใบสั่งซื้อต้องอยู่ในตัวเลือกเสมอ แม้ถูกปิดใช้งานไปแล้ว
  // ไม่เช่นนั้นเบราว์เซอร์จะเลือกรายการแรกแทนโดยผู้ใช้ไม่รู้ตัว
  const supplierOptions = (suppliers.ok ? suppliers.value : []).map((s) => ({
    id: s.id,
    label: `${s.supplierCode} · ${s.name}`,
  }));
  if (!supplierOptions.some((s) => s.id === po.supplierId)) {
    supplierOptions.unshift({
      id: po.supplierId,
      label: `${po.supplier.supplierCode} · ${po.supplier.name} (ปัจจุบัน)`,
    });
  }
  const productOptions = products.ok ? [...products.value] : [];
  for (const i of po.items) {
    if (!productOptions.some((p) => p.id === i.productId)) {
      productOptions.push({
        id: i.productId,
        sku: i.product.sku,
        name: `${i.product.name} (ปัจจุบัน)`,
      });
    }
  }
  const initialItems = po.items.map((i) => ({
    productId: i.productId,
    quantity: String(i.quantity),
    unitCost: i.unitCost,
  }));

  return (
    <Card title="แก้ไขฉบับร่าง">
      {!suppliers.ok && <OptionsWarning message={suppliers.message} />}
      {!products.ok && <OptionsWarning message={products.message} />}
      <ActionForm action={updatePurchaseOrder.bind(null, po.id)} className="space-y-4">
        <input type="hidden" name="origSupplierId" value={po.supplierId} />
        <input
          type="hidden"
          name="origItems"
          value={JSON.stringify(initialItems.map((i) => ({ ...i, quantity: Number(i.quantity) })))}
        />
        <Field label="ซัพพลายเออร์">
          {suppliers.ok ? (
            <select key={po.supplierId} name="supplierId" required defaultValue={po.supplierId} className={inputCls}>
              {supplierOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          ) : (
            <input key={po.supplierId} name="supplierId" required defaultValue={po.supplierId} className={inputCls} />
          )}
        </Field>
        <LineItemsEditor
          products={products.ok ? productOptions : null}
          withCost
          initial={initialItems}
        />
        <Field label="เพิ่มหมายเหตุ" hint="ข้อความนี้จะถูกต่อท้ายหมายเหตุเดิม ไม่แทนที่">
          <input name="note" className={inputCls} />
        </Field>
        <SubmitButton>บันทึกการแก้ไข</SubmitButton>
      </ActionForm>
    </Card>
  );
}
