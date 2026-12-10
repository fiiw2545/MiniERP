import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import type { StockReport } from "@/lib/types";
import { Card, Empty, ErrorBanner, Loading, PageHeader, TableWrap, tdCls, thCls } from "@/components/ui";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="แดชบอร์ด" />
      <Suspense fallback={<Loading />}>
        <Summary />
      </Suspense>
    </>
  );
}

async function Summary() {
  const res = await tryApi(apiFetch<StockReport>("/api/reports/stock"));
  if (!res.ok) return <ErrorBanner message={res.message} />;
  const r = res.value.data;
  // รายงานของ API นับสินค้าที่ reorderLevel = 0 และของหมดเป็น "ใกล้หมด" ด้วย
  // จึงกรองออกให้ตรงกับระบบแจ้งเตือนและหน้ารายการสินค้า
  const lowStock = r.lowStock.filter((p) => p.reorderLevel > 0);

  const stats = [
    { label: "สินค้าที่ใช้งาน", value: r.productCount },
    { label: "จำนวนสินค้าคงคลังรวม (หน่วย)", value: r.totalUnits },
    { label: "สินค้าใกล้หมด", value: lowStock.length, warn: lowStock.length > 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className="text-sm text-slate-500">{s.label}</div>
            <div className={`mt-1 text-3xl font-semibold ${s.warn ? "text-amber-600" : ""}`}>
              {s.value.toLocaleString("th-TH")}
            </div>
          </Card>
        ))}
      </div>
      <Card title="สินค้าใกล้หมด">
        {lowStock.length === 0 ? (
          <Empty>ไม่มีสินค้าใกล้หมด</Empty>
        ) : (
          <TableWrap>
            <thead className="bg-slate-50">
              <tr>
                <th className={thCls}>สินค้า</th>
                <th className={`${thCls} text-right`}>คงเหลือ</th>
                <th className={`${thCls} text-right`}>จุดสั่งซ้ำ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lowStock.map((p) => (
                <tr key={p.id}>
                  <td className={tdCls}>
                    <Link href={`/products/${p.id}`} className="text-blue-600 hover:underline">
                      {p.sku} · {p.name}
                    </Link>
                  </td>
                  <td className={`${tdCls} text-right font-medium text-amber-700`}>{p.stock}</td>
                  <td className={`${tdCls} text-right`}>{p.reorderLevel}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </div>
  );
}
