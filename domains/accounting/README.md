# domains/accounting

**Status: implemented (Fase 1, third domain).** Covers facturas, pagos,
presupuestos y ledger, per the master plan's Fase 1 scope.

## Tables (defined in `@hoa/db`, re-exported here — see `src/schema.ts`)

- `assessments` — recurring dues definitions (e.g. "2026 monthly fee")
- `invoices` — always tied to a `unit`; optionally generated from an
  `assessment` or a completed `maintenance_request`
- `payments` — money received against an invoice
- `budgets` / `budget_lines` — annual budget + its line items
- `ledger_entries` — append-only accounting ledger (debit on invoice
  creation, credit on payment); UPDATE/DELETE revoked for the app DB role,
  same as `audit_logs`

## Business rules (state machines + invariants)

- `assertInvoiceStatusTransition` — `draft → issued → paid/overdue/void`;
  no transitions out of a terminal `paid`/`void` state, and — importantly —
  **`issued`/`overdue` cannot jump straight to `paid` via the status PATCH
  endpoint**; `paid` is only ever reached automatically through
  `recordPayment()` once the invoice is fully covered.
- `assertPaymentAmountValid` — rejects a zero/negative payment and rejects
  any payment that would exceed the invoice's remaining balance.
- `generateInvoiceNumber` — deterministic `INV-YYYYMMDD-XXXX` formatting,
  pure and unit-tested.

All three are dependency-free pure functions, unit-tested in `__tests__/`.

## API (mounted in `apps/web/app/api/v1/`)

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/v1/assessments` | `assessments:read` | list assessments |
| POST | `/api/v1/assessments` | `assessments:write` | create an assessment |
| GET | `/api/v1/invoices?unitId=&status=` | `invoices:read` | list invoices |
| POST | `/api/v1/invoices` | `invoices:write` | create a draft invoice (posts a debit ledger entry) |
| GET | `/api/v1/invoices/:id` | `invoices:read` | fetch one invoice |
| PATCH | `/api/v1/invoices/:id` | `invoices:write` | transition status (issue/void) |
| GET | `/api/v1/invoices/:id/payments` | `payments:read` | list payments |
| POST | `/api/v1/invoices/:id/payments` | `payments:write` + step-up | record a payment |
| GET | `/api/v1/budgets` | `budgets:read` | list budgets |
| POST | `/api/v1/budgets` | `budgets:write` | create a budget |
| GET | `/api/v1/budgets/:id/lines` | `budgets:read` | list line items |
| POST | `/api/v1/budgets/:id/lines` | `budgets:write` | add a line item (updates budget total) |
| GET | `/api/v1/ledger?invoiceId=` | `ledger:read` + step-up | read the accounting ledger |

Money movements (recording a payment) and reading the ledger both require
recent step-up authentication — Zero Trust's "sensitive operations require
step-up" applied to financial data, mirroring the `audit_logs` example from
Fase 0.

## Running tests

```bash
pnpm --filter @hoa/domain-accounting test
```

## Next domain

`governance` (board, voting, resolutions, meetings) opens Fase 2 — see the
root `README.md`, section "Adding a new domain".
