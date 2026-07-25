# domains/compliance

**Status: implemented (Fase 2, second domain).** Covers audits, evidence,
and regulatory violations, per the master plan's Fase 2 scope — and
introduces the ERD's generic `documents`/`document_links` polymorphic
pattern that earlier domains simplified.

## Tables (defined in `@hoa/db`, re-exported here — see `src/schema.ts`)

- `documents` — the central file entity (any HOA document: contracts,
  evidence, photos...)
- `document_versions` — append-only version history per document
- `document_links` — **semi-polymorphic** attachment of a document to any of
  `resident_profile`, `maintenance_request`, `invoice`, `unit`,
  `board_meeting`, or `violation`. `(entityType, entityId)` is not a real
  foreign key (Postgres can't FK a dynamic table) — existence is checked at
  the service layer by `repository.entityExists()`, a small per-type
  dispatch that is the one place in the codebase that has to know about
  every linkable entity.
- `compliance_audits` — scheduled/internal/regulatory/financial/safety audits
- `compliance_evidence` — links an audit to a `documents` row
- `violations` — HOA rule violations against a `resident_profile`

## Business rules (state machines + pure helpers)

- `assertAuditStatusTransition` — `scheduled → in_progress → completed/failed`
- `assertViolationStatusTransition` — `reported → under_review → resolved/dismissed`
- `computeNextVersionNumber` — `max(existing versionNumbers) + 1`, or `1` for
  a document's first version

All three are dependency-free pure functions, unit-tested in `__tests__/`.

## API (mounted in `apps/web/app/api/v1/`)

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/v1/documents` | `documents:read` | list documents |
| POST | `/api/v1/documents` | `documents:write` | upload a document |
| GET | `/api/v1/documents/:id/versions` | `documents:read` | list version history |
| POST | `/api/v1/documents/:id/versions` | `documents:write` | append a version (auto-numbered) |
| GET | `/api/v1/documents/:id/links` | `document_links:read` | what a document is attached to |
| POST | `/api/v1/documents/:id/links` | `document_links:write` | attach a document to an entity |
| GET | `/api/v1/document-links?entityType=&entityId=` | `document_links:read` | reverse lookup: documents for an entity |
| GET | `/api/v1/compliance-audits` | `audits:read` | list audits |
| POST | `/api/v1/compliance-audits` | `audits:write` | schedule an audit |
| GET | `/api/v1/compliance-audits/:id` | `audits:read` | fetch one audit |
| PATCH | `/api/v1/compliance-audits/:id` | `audits:update` | transition status / record findings |
| GET | `/api/v1/compliance-audits/:id/evidence` | `evidence:read` | list evidence |
| POST | `/api/v1/compliance-audits/:id/evidence` | `evidence:write` | attach evidence (a document) |
| GET | `/api/v1/violations?residentProfileId=` | `violations:read` | list violations |
| POST | `/api/v1/violations` | `violations:write` | report a violation |
| GET | `/api/v1/violations/:id` | `violations:read` | fetch one violation |
| PATCH | `/api/v1/violations/:id` | `violations:update` | transition status |

## Running tests

```bash
pnpm --filter @hoa/domain-compliance test
```

## Next domain

`marketplace` (vendors, bids, orders, deals) — the last domain of Fase 2 —
see the root `README.md`, section "Adding a new domain". It can reuse the
`vendors` table from `maintenance` rather than redefining it.
