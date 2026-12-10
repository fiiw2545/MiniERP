"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";
import type { Product } from "@/lib/types";

export async function createProduct(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const { data } = await apiFetch<Product>("/api/products", {
      method: "POST",
      body: {
        sku: String(fd.get("sku") ?? "").trim(),
        name: String(fd.get("name") ?? "").trim(),
        price: String(fd.get("price") ?? ""),
        reorderLevel: Number(fd.get("reorderLevel") || 0),
      },
    });
    revalidatePath("/products");
    redirect(`/products/${data.id}`);
  });
}

export async function updateProduct(
  id: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    await apiFetch(`/api/products/${id}`, {
      method: "PATCH",
      body: {
        name: String(fd.get("name") ?? "").trim(),
        price: String(fd.get("price") ?? ""),
        reorderLevel: Number(fd.get("reorderLevel") || 0),
        isActive: fd.get("isActive") === "true",
      },
    });
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
  });
}
