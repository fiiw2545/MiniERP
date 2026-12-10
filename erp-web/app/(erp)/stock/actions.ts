"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";

export async function receiveStock(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const note = String(fd.get("note") ?? "").trim();
    await apiFetch("/api/stock/receipts", {
      method: "POST",
      body: {
        productId: String(fd.get("productId") ?? ""),
        quantity: Number(fd.get("quantity")),
        ...(note ? { note } : {}),
      },
    });
    revalidatePath("/stock");
    revalidatePath("/products");
    return { message: "รับสินค้าเข้าสต็อกเรียบร้อย" };
  });
}

export async function adjustStock(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const mode = String(fd.get("mode")) === "newStock" ? "newStock" : "delta";
    const { data } = await apiFetch<{ previousStock: number }>("/api/stock/adjustments", {
      method: "POST",
      body: {
        productId: String(fd.get("productId") ?? ""),
        [mode]: Number(fd.get("value")),
        note: String(fd.get("note") ?? "").trim(),
      },
    });
    revalidatePath("/stock");
    revalidatePath("/products");
    revalidatePath("/alerts");
    return { message: `ปรับยอดเรียบร้อย (ยอดก่อนหน้า ${data.previousStock})` };
  });
}
