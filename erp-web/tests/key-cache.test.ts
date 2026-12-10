import { afterEach, describe, expect, it, vi } from "vitest";
import { cachedForKey, clearKeyCache, invalidateKey, keyId } from "@/lib/key-cache";

afterEach(() => clearKeyCache());

describe("keyId", () => {
  it("ไม่มี key ดิบอยู่ในผลลัพธ์ และคงที่ต่อ key", () => {
    const id = keyId("sk_live_secret");
    expect(id).not.toContain("secret");
    expect(id).toBe(keyId("sk_live_secret"));
    expect(id).not.toBe(keyId("sk_live_other"));
  });
});

describe("cachedForKey", () => {
  it("เรียก loader ครั้งเดียวภายใน TTL", async () => {
    const load = vi.fn(async () => [1, 2]);
    expect(await cachedForKey("k", "list", 1000, load)).toEqual([1, 2]);
    expect(await cachedForKey("k", "list", 1000, load)).toEqual([1, 2]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("รวม request ที่ยิงพร้อมกันเป็นครั้งเดียว", async () => {
    const load = vi.fn(async () => "x");
    await Promise.all([
      cachedForKey("k", "a", 1000, load),
      cachedForKey("k", "a", 1000, load),
    ]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("แยกแคชตาม key และชื่อ", async () => {
    const load = vi.fn(async () => 1);
    await cachedForKey("k1", "a", 1000, load);
    await cachedForKey("k2", "a", 1000, load);
    await cachedForKey("k1", "b", 1000, load);
    expect(load).toHaveBeenCalledTimes(3);
  });

  it("หมดอายุแล้วโหลดใหม่", async () => {
    vi.useFakeTimers();
    const load = vi.fn(async () => 1);
    await cachedForKey("k", "a", 1000, load);
    vi.advanceTimersByTime(1001);
    await cachedForKey("k", "a", 1000, load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("ไม่เก็บผลที่ล้มเหลว", async () => {
    const load = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce(7);
    await expect(cachedForKey("k", "a", 1000, load)).rejects.toThrow("down");
    expect(await cachedForKey("k", "a", 1000, load)).toBe(7);
  });

  it("invalidateKey ล้างเฉพาะ key นั้น", async () => {
    const load = vi.fn(async () => 1);
    await cachedForKey("k1", "a", 1000, load);
    await cachedForKey("k2", "a", 1000, load);
    invalidateKey("k1");
    await cachedForKey("k1", "a", 1000, load);
    await cachedForKey("k2", "a", 1000, load);
    expect(load).toHaveBeenCalledTimes(3);
  });
});
