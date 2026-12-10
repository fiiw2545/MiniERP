"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, runAction, type ActionState } from "@/lib/api";

export async function acknowledgeAlert(
  id: string,
): Promise<ActionState> {
  return runAction(async () => {
    await apiFetch(`/api/alerts/low-stock/${id}/acknowledge`, { method: "POST" });
    revalidatePath("/alerts");
    revalidatePath("/");
  });
}
