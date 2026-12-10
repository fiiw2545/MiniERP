import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { first, formatMoney, isLowStock, pageOf, type SearchParams } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ActiveBadge, Badge, btnCls, btnGhostCls, Empty, ErrorBanner, inputCls, Loading, PageHeader, TableWrap, tdCls, thCls } from "@/components/ui";
import { Pagination } from "@/components/pagination";

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="สินค้า">
        <Link href="/products/new" className={btnCls}>
          + เพิ่มสินค้า
        </Link>
      </PageHeader>
      <Suspense fallback={<Loading />}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = first(sp.q) ?? "";
  const isActive = first(sp.isActive) ?? "";
  const res = await tryApi(
    apiFetch<Product[]>("/api/products", {
      query: { q, isActive, page: pageOf(sp) },
    }),
  );

  return (
    <>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="ค้นหา SKU หรือชื่อ" className={`${inputCls} max-w-xs`} />
        <select name="isActive" defaultValue={isActive} className={`${inputCls} w-40`}>
          <option value="">ทุกสถานะ</option>
          <option value="true">ใช้งาน</option>
          <option value="false">ปิดใช้งาน</option>
        </select>
        <button className={btnGhostCls}>ค้นหา</button>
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
                <th className={thCls}>SKU</th>
                <th className={thCls}>ชื่อ</th>
                <th className={`${thCls} text-right`}>ราคา</th>
                <th className={`${thCls} text-right`}>คงเหลือ</th>
                <th className={thCls}>สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className={tdCls}>
                    <Link href={`/products/${p.id}`} className="text-blue-600 hover:underline">
                      {p.sku}
                    </Link>
                  </td>
                  <td className={tdCls}>{p.name}</td>
                  <td className={`${tdCls} text-right`}>{formatMoney(p.price)}</td>
                  <td className={`${tdCls} text-right`}>
                    {p.stock}{" "}
                    {isLowStock(p) && <Badge tone="amber">ใกล้หมด</Badge>}
                  </td>
                  <td className={tdCls}>
                    <ActiveBadge active={p.isActive} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/products" searchParams={sp} />
        </>
      )}
    </>
  );
}
