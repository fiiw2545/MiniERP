import { afterEach, vi } from "vitest";
import { cookieJar } from "./helpers";

/**
 * จำลอง next/headers และ next/navigation:
 * - cookie อยู่ใน Map ที่เทสต์ตั้งค่าได้ผ่าน cookieJar
 * - redirect/notFound โยน error ที่มี digest แบบเดียวกับ Next
 */
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name)! } : undefined,
    set: (name: string, value: string) => void cookieJar.set(name, value),
    delete: (name: string) => void cookieJar.delete(name),
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { digest: `NEXT_REDIRECT;replace;${url};307;` });
  },
  notFound: () => {
    throw Object.assign(new Error("NEXT_HTTP_ERROR_FALLBACK;404"), {
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  },
}));

afterEach(() => {
  cookieJar.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
