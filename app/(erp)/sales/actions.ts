"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";
import type { SalesOrder } from "@/lib/types";

export async function createSale(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const ids = fd.getAll("productId").map(String);
    const qty = fd.getAll("quantity").map(String);
    const note = String(fd.get("note") ?? "").trim();
    const { data } = await apiFetch<SalesOrder>("/api/sales/orders", {
      method: "POST",
      body: {
        items: ids.map((productId, i) => ({ productId, quantity: Number(qty[i]) })),
        ...(note ? { note } : {}),
      },
    });
    revalidatePath("/sales");
    revalidatePath("/products");
    redirect(`/sales/${data.id}`);
  });
}

export async function cancelSale(
  id: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const reason = String(fd.get("reason") ?? "").trim();
    await apiFetch(`/api/sales/orders/${id}/cancel`, {
      method: "POST",
      body: reason ? { reason } : {},
    });
    revalidatePath("/sales");
    revalidatePath(`/sales/${id}`);
    revalidatePath("/products");
  });
}
