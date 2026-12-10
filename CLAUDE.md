# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working in this workspace.

This folder is not a repository. It holds two separate projects, each with its own git repo, CLAUDE.md and README (Thai):

| Folder | What | Port | Guide |
|---|---|---|---|
| `mini-erp/` | Multi-tenant REST API (Next.js 16 + Prisma 7 + PostgreSQL), API-key auth, plus a portal for tenant users to manage keys | 3000 | `mini-erp/CLAUDE.md` |
| `erp-web/` | Web UI that calls the mini-erp API server-side with the user's API key | 3001 | `erp-web/CLAUDE.md` |

Read the guide of the project you are working in. Both use a Next.js version with breaking changes (see each `AGENTS.md`).

## Running both

```bash
cd mini-erp && docker compose up -d db && npm run build && npm start   # :3000
cd erp-web  && npm run build && npm start                              # :3001, MINI_ERP_API_URL defaults to http://localhost:3000
```

Get an API key from the mini-erp portal (`/dashboard/keys`) or `npm run key:create` in `mini-erp`, then log in to erp-web with it.

## Cross-project rules

- erp-web depends on the API contract: response shape `{ data, pagination }` / `{ error, code }`, scopes, the `X-API-Key-Expires-At` header and the Thai/English error messages mapped in `erp-web/lib/error-messages.ts`. When you change an endpoint, validation message or scope in mini-erp, update `erp-web/lib/types.ts`, `lib/error-messages.ts` and the affected page.
- Rate limit is per key (default 60 req/min). erp-web pages make several requests each; raise `RATE_LIMIT_PER_MINUTE` in `mini-erp/.env` if users hit 429.

## Status (2026-12-11)

- **mini-erp**: feature-complete for the current scope (products, suppliers, purchase orders, sales orders, stock movements/receipts/adjustments, stock report, low-stock alerts, audit logs, key rotation, portal). Has CI.
- **erp-web**: has a page or action for every mini-erp endpoint except `/api/health`. `tsc`, `npm run lint`, `npm test` (47 tests) and `npm run build` all pass.
- Open items:
  - [ ] erp-web: commit the pending work (error pages, `lib/key-cache.ts`, vitest setup and tests, changes to `lib/api.ts` / `lib/options.ts`).
  - [ ] erp-web: add CI (typecheck, lint, test, build), after regenerating `package-lock.json` on Linux/WSL.
  - [ ] erp-web: end-to-end check against a running mini-erp (log in, open every menu, create and cancel a PO and a sale).
  - [ ] Deployment (if needed): HTTPS in front of erp-web (session cookies are `secure` in production), and a way to run both apps (Dockerfile or process manager).
