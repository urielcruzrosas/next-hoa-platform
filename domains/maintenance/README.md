# domains/maintenance

**Status: implemented (Fase 1, second domain).** Covers requests, work
orders, inventory (assets) and vendors, per the master plan's Fase 1 scope.

## Tables (defined in `@hoa/db`, re-exported here — see `src/schema.ts`)

- `vendors` / `vendor_contracts`
- `maintenance_requests` — submitted by a user, optionally tied to a `unit`
- `work_orders` — 1:1 with a maintenance request (unique constraint), optionally assigned to a vendor
- `maintenance_assets` — the "inventory" (tools/equipment)
- `work_order_assets` — join table (a work order can use several assets)

All have `tenant_id` + audit/soft-delete columns and RLS policies.

## Business rules (state machines)

Both `maintenance_requests.status` and `work_orders.status` are guarded by
an explicit allowed-transitions map in `service.ts`
(`assertMaintenanceRequestTransition`, `assertWorkOrderTransition`) — e.g. a
request can't jump straight from `open` to `resolved`, and a work order
can't be re-opened once `completed`. These are pure functions with no DB
dependency, unit-tested in `__tests__/status-transitions.test.ts`.

## API (mounted in `apps/web/app/api/v1/`)

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/v1/vendors` | `vendors:read` | list vendors |
| POST | `/api/v1/vendors` | `vendors:write` | create a vendor |
| GET | `/api/v1/maintenance-requests?unitId=&status=` | `maintenance:read` | list requests |
| POST | `/api/v1/maintenance-requests` | `maintenance:write` | submit a request |
| GET | `/api/v1/maintenance-requests/:id` | `maintenance:read` | fetch one request |
| PATCH | `/api/v1/maintenance-requests/:id` | `maintenance:update` | transition status |
| POST | `/api/v1/maintenance-requests/:id/work-order` | `work_orders:write` | generate the 1:1 work order |
| PATCH | `/api/v1/work-orders/:id` | `work_orders:write` | transition work order status |
| GET | `/api/v1/assets` | `assets:read` | list inventory |
| POST | `/api/v1/assets` | `assets:write` | register an asset |

## Running tests

```bash
pnpm --filter @hoa/domain-maintenance test
```

## Next domain

`accounting` (facturas, pagos, presupuestos, ledger) — see the root
`README.md`, section "Adding a new domain". It will reference `units` (from
`residents`) and can reference `maintenance_requests`/`work_orders` for
maintenance-triggered invoices, per the ERD's "Trabajo completado → Cobro"
flow.
