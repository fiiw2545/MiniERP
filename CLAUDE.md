# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working in this workspace.

This is a monorepo (https://github.com/fiiw2545/MiniERP) with two independent npm projects, each with its own `package.json`, CLAUDE.md and README (Thai). Run npm commands inside the project folder, not at the root. Both projects' earlier histories were imported with `git read-tree --prefix`, so `git log -- mini-erp/` shows their old commits.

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

- **mini-erp**: feature-complete for the current scope (products, suppliers, purchase orders, sales orders, stock movements/receipts/adjustments, stock report, low-stock alerts, audit logs, key rotation, portal). Has CI (root `.github/workflows/ci.yml`, job `mini-erp`).
- **erp-web**: has a page or action for every mini-erp endpoint except `/api/health`. `tsc`, `npm run lint`, `npm test` (47 tests) and `npm run build` all pass.
- Open items:
  - [ ] erp-web: add a job to `.github/workflows/ci.yml` (typecheck, lint, test, build), after regenerating `package-lock.json` on Linux/WSL. CI currently covers mini-erp only.
  - [ ] erp-web: end-to-end check against a running mini-erp (log in, open every menu, create and cancel a PO and a sale).
  - [ ] Deployment (if needed): HTTPS in front of erp-web (session cookies are `secure` in production), and a way to run both apps (Dockerfile or process manager).
