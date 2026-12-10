import { createHash } from "node:crypto";

/**
 * แคชในหน่วยความจำแยกตาม API key (เก็บเป็น hash ไม่เก็บ key ดิบ)
 * ใช้กับข้อมูลที่โหลดซ้ำบ่อยแต่เปลี่ยนไม่บ่อย เช่นรายการใน dropdown
 * เพื่อลดจำนวน request ไม่ให้ชน rate limit ของ mini-erp
 */

type Entry = { expiresAt: number; value: Promise<unknown> };

const store = new Map<string, Entry>();
const MAX_ENTRIES = 500;

export function keyId(apiKey: string): string {
  return createHash("sha256").update(apiKey).digest("hex").slice(0, 32);
}

export function cachedForKey<T>(
  apiKey: string,
  name: string,
  ttlMs: number,
  load: () => Promise<T>,
): Promise<T> {
  const id = `${keyId(apiKey)}:${name}`;
  const now = Date.now();
  const hit = store.get(id);
  if (hit && hit.expiresAt > now) return hit.value as Promise<T>;

  const value = load();
  store.set(id, { expiresAt: now + ttlMs, value });
  // โหลดไม่สำเร็จ ไม่เก็บไว้ ครั้งหน้าจะลองใหม่
  value.catch(() => {
    if (store.get(id)?.value === value) store.delete(id);
  });
  prune(now);
  return value;
}

/** ล้างแคชทั้งหมดของ key นี้ (เรียกหลังบันทึกข้อมูลสำเร็จ) */
export function invalidateKey(apiKey: string): void {
  const prefix = `${keyId(apiKey)}:`;
  for (const id of store.keys()) if (id.startsWith(prefix)) store.delete(id);
}

function prune(now: number) {
  if (store.size <= MAX_ENTRIES) return;
  for (const [id, e] of store) if (e.expiresAt <= now) store.delete(id);
  // ยังเกิน: ลบรายการเก่าสุดก่อน (Map เรียงตามลำดับที่ใส่)
  for (const id of store.keys()) {
    if (store.size <= MAX_ENTRIES) break;
    store.delete(id);
  }
}

/** สำหรับเทสต์ */
export function clearKeyCache(): void {
  store.clear();
}
