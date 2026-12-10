import "server-only";
import { cache } from "react";
import { apiFetch } from "./api";
import { formatMoney } from "./format";
import type { Product, Supplier } from "./types";
import type { ProductOption } from "@/components/line-items-editor";

// API ให้ได้สูงสุด 100 รายการต่อครั้ง และจำกัดจำนวน request ต่อนาที จึงต้องมีเพดาน
const MAX_PAGES = 20;

// cache: หน้าเดียวกันขอรายการชุดเดียวกันหลายที่ จะยิง API แค่รอบเดียวต่อการ render
const fetchAll = cache(async (path: string, isActive?: "true") => {
  const all: unknown[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, pagination } = await apiFetch<unknown[]>(path, {
      query: { isActive, limit: 100, page },
    });
    all.push(...data);
    if (!pagination || page >= pagination.totalPages) break;
  }
  return all;
});

/** สินค้าสำหรับ dropdown (ค่าเริ่มต้นเฉพาะที่ใช้งานอยู่) */
export async function getProductOptions({
  includeInactive = false,
} = {}): Promise<ProductOption[]> {
  const products = (await fetchAll(
    "/api/products",
    includeInactive ? undefined : "true",
  )) as Product[];
  return products.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.isActive ? p.name : `${p.name} (ปิดใช้งาน)`,
    saleInfo: `${formatMoney(p.price)} · คงเหลือ ${p.stock}`,
  }));
}

export async function getSupplierOptions({
  includeInactive = false,
} = {}): Promise<Supplier[]> {
  return (await fetchAll(
    "/api/suppliers",
    includeInactive ? undefined : "true",
  )) as Supplier[];
}
