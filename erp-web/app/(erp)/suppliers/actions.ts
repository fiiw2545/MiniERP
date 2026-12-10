"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";
import type { Supplier } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function createSupplier(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const body: Record<string, string> = {
      supplierCode: str(fd, "supplierCode"),
      name: str(fd, "name"),
    };
    if (str(fd, "email")) body.email = str(fd, "email");
    if (str(fd, "phone")) body.phone = str(fd, "phone");
    const { data } = await apiFetch<Supplier>("/api/suppliers", {
      method: "POST",
      body,
    });
    revalidatePath("/suppliers");
    redirect(`/suppliers/${data.id}`);
  });
}

export async function updateSupplier(
  id: string,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    await apiFetch(`/api/suppliers/${id}`, {
      method: "PATCH",
      // ส่ง "" เพื่อล้างค่า email/phone
      body: {
        name: str(fd, "name"),
        email: str(fd, "email"),
        phone: str(fd, "phone"),
        isActive: fd.get("isActive") === "true",
      },
    });
    revalidatePath("/suppliers");
    revalidatePath(`/suppliers/${id}`);
  });
}
