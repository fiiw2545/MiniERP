import Link from "next/link";
import { Suspense } from "react";
import { apiFetch, tryApi } from "@/lib/api";
import { first, pageOf, type SearchParams } from "@/lib/format";
import type { Supplier } from "@/lib/types";
import { ActiveBadge, btnCls, btnGhostCls, Empty, ErrorBanner, inputCls, Loading, PageHeader, TableWrap, tdCls, thCls } from "@/components/ui";
import { Pagination } from "@/components/pagination";

export default function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <PageHeader title="ซัพพลายเออร์">
        <Link href="/suppliers/new" className={btnCls}>
          + เพิ่มซัพพลายเออร์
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
  const q = first(sp.q) ?? "";
  const isActive = first(sp.isActive) ?? "";
  const res = await tryApi(
    apiFetch<Supplier[]>("/api/suppliers", { query: { q, isActive, page: pageOf(sp) } }),
  );
  return (
    <>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="ค้นหารหัสหรือชื่อ" className={`${inputCls} max-w-xs`} />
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
                <th className={thCls}>รหัส</th>
                <th className={thCls}>ชื่อ</th>
                <th className={thCls}>อีเมล</th>
                <th className={thCls}>โทร</th>
                <th className={thCls}>สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {res.value.data.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className={tdCls}>
                    <Link href={`/suppliers/${s.id}`} className="text-blue-600 hover:underline">
                      {s.supplierCode}
                    </Link>
                  </td>
                  <td className={tdCls}>{s.name}</td>
                  <td className={tdCls}>{s.email ?? "-"}</td>
                  <td className={tdCls}>{s.phone ?? "-"}</td>
                  <td className={tdCls}><ActiveBadge active={s.isActive} /></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pagination pagination={res.value.pagination} basePath="/suppliers" searchParams={sp} />
        </>
      )}
    </>
  );
}
