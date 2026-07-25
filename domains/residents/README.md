# domains/residents

**Status: implemented (Fase 1, first domain).** Covers perfiles, historial
(vía `audit_logs`), documentos y vehículos per the master plan's Fase 1 scope.

## Tables (defined in `@hoa/db`, re-exported here — see `src/schema.ts`)

- `units` — physical property units within a tenant
- `resident_profiles` — links a `users` row to a `units` row (owner/tenant/family)
- `vehicles` — vehicles registered to a resident profile
- `resident_documents` — resident-scoped documents (simplified; the full
  polymorphic document system is deferred to the `compliance` domain)

All four have `tenant_id` + the standard audit/soft-delete columns, and RLS
policies in `packages/db/src/rls/policies.sql`.

## Layers

```
src/
├── schema.ts       # re-exports the Drizzle tables from @hoa/db
├── types.ts         # Zod schemas + inferred types (Unit, ResidentProfile, Vehicle...)
├── repository.ts      # raw Drizzle queries, always via withTenantScope()
├── service.ts           # business logic + recordAudit() calls — the only
│                          layer Route Handlers are allowed to call
└── __tests__/              # Vitest — pure-logic tests (no DB required)
```

## API (mounted in `apps/web/app/api/v1/`)

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/v1/units` | `units:read` | list units |
| POST | `/api/v1/units` | `units:write` | create a unit |
| GET | `/api/v1/residents?unitId=` | `residents:read` | list resident profiles |
| POST | `/api/v1/residents` | `residents:write` | create a resident profile |
| GET | `/api/v1/residents/:id` | `residents:read` | fetch one profile |
| DELETE | `/api/v1/residents/:id` | `residents:delete` + step-up | soft-delete |
| GET | `/api/v1/residents/:id/vehicles` | `vehicles:read` | list a resident's vehicles |
| POST | `/api/v1/residents/:id/vehicles` | `vehicles:write` | register a vehicle |

Every route: passes through `middleware.ts` (JWT + tenant + rate limit) →
`withRequestContext()` rebuilds the AsyncLocalStorage context →
`requirePermission()` checks fine-grained access → `service.ts` runs the
business logic and calls `recordAudit()` on every mutation.

## Running tests

```bash
pnpm --filter @hoa/domain-residents test
```

## Next domain

Copy this folder's shape for `maintenance` or `accounting` next — see the
root `README.md`, section "Adding a new domain".
