import { vi } from "vitest";

/** cookie จำลองที่ next/headers (mock ใน setup.ts) อ่าน/เขียน */
export const cookieJar = new Map<string, string>();

type FakeResponse = {
  status?: number;
  body?: unknown;
  headers?: Record<string, string>;
};

/** แทน fetch ด้วย mock ที่ตอบตามลำดับ และเก็บ request ไว้ตรวจ */
export function mockFetch(...responses: (FakeResponse | Error)[]) {
  const queue = [...responses];
  const fn = vi.fn<(url: URL | string, init?: RequestInit) => Promise<Response>>(async () => {
    const next = queue.length > 1 ? queue.shift()! : queue[0];
    if (next instanceof Error) throw next;
    return new Response(next.body === undefined ? null : JSON.stringify(next.body), {
      status: next.status ?? 200,
      statusText: "Status",
      headers: next.headers,
    });
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

export function requestOf(fn: ReturnType<typeof mockFetch>, i = 0) {
  const [url, init] = fn.mock.calls[i];
  return { url: new URL(String(url)), init: init ?? {} };
}
