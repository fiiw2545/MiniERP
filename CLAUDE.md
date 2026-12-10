# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

erp-web: the web UI for the **mini-erp** REST API (`../mini-erp`). Next.js 16 App Router + React 19 + Tailwind 4. No database of its own: every piece of data comes from mini-erp. The README is in Thai and covers setup and known limits. UI text is Thai.

`AGENTS.md` warns that this Next.js version has breaking changes. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (e.g. `proxy.ts` replaces `middleware.ts`).

## Commands

```bash
npm run build && npm start   # production on port 3001 (mini-erp must run on :3000)
npm run dev                  # dev on port 3001
npm test                     # vitest, no API or DB needed (fetch is mocked)
npx vitest run tests/api.test.ts      # a single file
npm run typecheck            # `next typegen && tsc --noEmit`
npm run lint
```

Config: `MINI_ERP_API_URL` in `.env.local` (default `http://localhost:3000`, no trailing slash). See `.env.example`.

## Architecture

- **The API is called only from the server.** `apiFetch` (`lib/api.ts`, `server-only`) reads the API key from the httpOnly session cookie and sends `Authorization: Bearer`. mini-erp has no CORS; never move API calls or the key to client components.
- **Login** (`app/login/actions.ts`) validates a key by calling `GET /api/products?limit=1`. 401 = bad key; 403 without `TENANT_INACTIVE` = missing scope but still allowed in. `proxy.ts` only checks that the cookie exists.
- **401 during render** redirects to `/logout` (`app/logout/route.ts`), because cookies cannot be deleted while rendering.
- **Error handling**: pages use `tryApi(promise)` → `Result<T>`; Server Actions are wrapped in `runAction` → `ActionState`. Both convert `ApiError` with `friendlyMessage` (`lib/error-messages.ts` translates API messages to Thai) and must rethrow Next internal errors (`isNextInternalError`, digest `NEXT_...`). 403 shows "no permission" per section instead of failing the page.
- **Cookies can only be set in Server Actions / Route Handlers**, so the key-expiry banner (`lib/key-expiry.ts`, header `X-API-Key-Expires-At`) refreshes only on login and on writes.
- **Dropdown options** (`lib/options.ts`) page through products/suppliers (100 per request, max 20 pages) and are cached per key for 60s in `lib/key-cache.ts` (keyed by a sha256 of the key). Any write through `apiFetch` invalidates that key's cache. This exists to stay under mini-erp's rate limit (60 req/min/key by default).
- **Next config**: `cacheComponents: true`. Pages that read cookies render their data inside `<Suspense>`. Do not use `export const dynamic`.
- **Dates**: date filters are converted to Asia/Bangkok day bounds (`dayStartBkk`/`dayEndBkk` in `lib/format.ts`). Money fields arrive as strings and are shown as THB.
- Shared UI is in `components/` (`ui.tsx`, `action-form.tsx`, `line-items-editor.tsx`, `pagination.tsx`); API response types in `lib/types.ts`.

## Tests

- `tests/setup.ts` mocks `next/headers` (cookies backed by `cookieJar` in `tests/helpers.ts`) and `next/navigation` (redirect/notFound throw errors with a Next-style digest). `mockFetch` stubs global `fetch`.
- `vitest.config.mts` aliases `server-only` to an empty stub and upper-cases the Windows drive letter (otherwise the setup file loads twice when the shell was opened as `c:\...`).

## Gotchas

- Session cookies are `secure` when `NODE_ENV=production`. With `npm start`, logging in over plain http from anything other than `localhost` (e.g. a LAN IP) silently fails; put it behind HTTPS.
- `package-lock.json` was generated on Windows. Regenerate it on Linux/WSL (`npm install --package-lock-only`) before adding a Linux CI with `npm ci`.
