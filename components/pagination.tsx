import Link from "next/link";
import type { Pagination as P } from "@/lib/types";
import { first, type SearchParams } from "@/lib/format";
import { btnGhostCls } from "./ui";

export function Pagination({
  pagination,
  basePath,
  searchParams,
}: {
  pagination?: P;
  basePath: string;
  searchParams: SearchParams;
}) {
  if (!pagination) return null;
  const { page, totalPages, total } = pagination;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      const val = first(v);
      if (val && k !== "page") qs.set(k, val);
    }
    qs.set("page", String(p));
    return `${basePath}?${qs}`;
  };

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
      <span>
        ทั้งหมด {total.toLocaleString("th-TH")} รายการ · หน้า {page}/{Math.max(totalPages, 1)}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link className={btnGhostCls} href={href(page - 1)}>
            ← ก่อนหน้า
          </Link>
        )}
        {page < totalPages && (
          <Link className={btnGhostCls} href={href(page + 1)}>
            ถัดไป →
          </Link>
        )}
      </div>
    </div>
  );
}
