"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";
import type { PurchaseOrder } from "@/lib/types";

function readItems(fd: FormData) {
  const ids = fd.getAll("productId").map(String);
  const qty = fd.getAll("quantity").map(String);
  const cost = fd.getAll("unitCost").map(String);
  return ids.map((productId, i) => ({
    productId,
    quantity: Number(qty[i]),
    unitCost: cost[i],
  }));
}

export async function createPurchaseOrder(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const note = String(fd.get("note") ?? "").trim();
    const { data } = await apiFetch<PurchaseOrder>("/api/purchase-orders", {
      method: "POST",
      body: {
        supplierId: String(fd.get("supplierId") ?? ""),
        items: readItems(fd),
        ...(note ? { note } : {}),
      },
    });
    revalidatePath("/purchase-orders");
    redirect(`/purchase-orders/${data.id}`);
  });
}

type Item = ReturnType<typeof readItems>[number];

/** เทียบรายการสินค้าโดยไม่สนลำดับ และถือว่า "10" กับ "10.00" เท่ากัน */
function itemsKey(items: Item[]): string {
  return items
    .map((i) => `${i.productId}:${i.quantity}:${Number(i.unitCost)}`)
    .sort()
    .join("|");
}

// แก้ไขได้เฉพาะ DRAFT; items จะแทนที่ทั้งชุด; note จะถูก "ต่อท้าย" (ตามพฤติกรรมของ API)
export async function updatePurchaseOrder(
  id: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const note = String(fd.get("note") ?? "").trim();
    const supplierId = String(fd.get("supplierId") ?? "");
    const items = readItems(fd);
    const origItems = JSON.parse(String(fd.get("origItems") ?? "[]")) as Item[];

    // ส่งเฉพาะที่เปลี่ยนจริง เพราะ API บันทึกประวัติลง note ตามฟิลด์ที่ได้รับ
    const body = {
      ...(supplierId !== fd.get("origSupplierId") ? { supplierId } : {}),
      ...(itemsKey(items) !== itemsKey(origItems) ? { items } : {}),
      ...(note ? { note } : {}),
    };
    if (Object.keys(body).length === 0) return { message: "ไม่มีการเปลี่ยนแปลง" };

    await apiFetch(`/api/purchase-orders/${id}`, { method: "PATCH", body });
    revalidatePath("/purchase-orders");
    revalidatePath(`/purchase-orders/${id}`);
  });
}

export async function confirmPurchaseOrder(
  id: string,
): Promise<ActionState> {
  return runAction(async () => {
    await apiFetch(`/api/purchase-orders/${id}/confirm`, { method: "POST" });
    revalidatePath("/purchase-orders");
    revalidatePath(`/purchase-orders/${id}`);
  });
}

export async function cancelPurchaseOrder(
  id: string,
): Promise<ActionState> {
  return runAction(async () => {
    await apiFetch(`/api/purchase-orders/${id}/cancel`, { method: "POST" });
    revalidatePath("/purchase-orders");
    revalidatePath(`/purchase-orders/${id}`);
  });
}

// รับของ: ฟิลด์ qty_<purchaseOrderItemId> ต่อบรรทัด (ข้ามบรรทัดที่เป็น 0/ว่าง)
export async function receivePurchaseOrder(
  id: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const items: { purchaseOrderItemId: string; quantity: number }[] = [];
    for (const [k, v] of fd.entries()) {
      if (!k.startsWith("qty_")) continue;
      const quantity = Number(v);
      if (quantity > 0)
        items.push({ purchaseOrderItemId: k.slice(4), quantity });
    }
    if (items.length === 0) return { error: "กรุณากรอกจำนวนที่รับอย่างน้อย 1 รายการ" };
    const note = String(fd.get("note") ?? "").trim();
    await apiFetch(`/api/purchase-orders/${id}/receipts`, {
      method: "POST",
      body: { items, ...(note ? { note } : {}) },
    });
    revalidatePath("/purchase-orders");
    revalidatePath(`/purchase-orders/${id}`);
    return { message: "บันทึกการรับของเรียบร้อย สต็อกถูกเพิ่มแล้ว" };
  });
}
