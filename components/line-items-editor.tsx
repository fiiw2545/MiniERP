"use client";

import { useState } from "react";
import { btnGhostCls, inputCls } from "./ui";

export type ProductOption = { id: string; sku: string; name: string; saleInfo?: string };
export type LineItem = { productId: string; quantity: string; unitCost: string };

/**
 * ตารางรายการสินค้าแบบเพิ่ม/ลบแถวได้ ส่งค่าเป็นฟิลด์ productId[], quantity[], unitCost[]
 * (withCost = true สำหรับใบสั่งซื้อ, false สำหรับใบขายที่ราคามาจากสินค้า)
 * products = null เมื่อโหลดรายการสินค้าไม่ได้ (เช่น key ไม่มี products:read) จะให้กรอก ID แทน
 */
export function LineItemsEditor({
  products,
  withCost,
  initial,
}: {
  products: ProductOption[] | null;
  withCost: boolean;
  initial?: LineItem[];
}) {
  const [rows, setRows] = useState<LineItem[]>(
    initial?.length ? initial : [{ productId: "", quantity: "1", unitCost: "" }],
  );

  const update = (i: number, patch: Partial<LineItem>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-slate-700">รายการสินค้า</div>
      {rows.map((row, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          {products ? (
            <select
              name="productId"
              required
              value={row.productId}
              onChange={(e) => update(i, { productId: e.target.value })}
              className={`${inputCls} min-w-56 flex-1`}
            >
              <option value="">— เลือกสินค้า —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} · {p.name}
                  {!withCost && p.saleInfo ? ` · ${p.saleInfo}` : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              name="productId"
              required
              placeholder="Product ID"
              aria-label="Product ID"
              value={row.productId}
              onChange={(e) => update(i, { productId: e.target.value.trim() })}
              className={`${inputCls} min-w-56 flex-1`}
            />
          )}
          <input
            name="quantity"
            type="number"
            min={1}
            step={1}
            required
            placeholder="จำนวน"
            value={row.quantity}
            onChange={(e) => update(i, { quantity: e.target.value })}
            className={`${inputCls} w-24`}
          />
          {withCost && (
            <input
              name="unitCost"
              type="number"
              min={0}
              step="0.01"
              required
              placeholder="ต้นทุน/หน่วย"
              value={row.unitCost}
              onChange={(e) => update(i, { unitCost: e.target.value })}
              className={`${inputCls} w-32`}
            />
          )}
          <button
            type="button"
            disabled={rows.length === 1}
            onClick={() => setRows((r) => r.filter((_, idx) => idx !== i))}
            className={btnGhostCls}
            aria-label="ลบแถว"
          >
            ลบ
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setRows((r) => [...r, { productId: "", quantity: "1", unitCost: "" }])
        }
        className={btnGhostCls}
      >
        + เพิ่มรายการ
      </button>
    </div>
  );
}
