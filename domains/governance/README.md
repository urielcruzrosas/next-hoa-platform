# domains/governance

**Status: implemented (Fase 2, first domain).** Covers board meetings,
proposals, voting, and resolutions, per the master plan's Fase 2 scope.

## Tables (defined in `@hoa/db`, re-exported here — see `src/schema.ts`)

- `board_meetings`
- `proposals` — belong to a meeting, proposed by a `user`
- `votes` — one per `user` per proposal (unique constraint); immutable —
  UPDATE/DELETE revoked for the app DB role, same treatment as `audit_logs`
  and `ledger_entries` (a correction is a new proposal, not an edited vote)
- `resolutions` — 1:1 with an **approved** proposal

## Business rules

- `assertProposalTransition` — `draft → open_for_voting → approved/rejected/withdrawn`.
  Approving/rejecting is **not** reachable directly through the status
  PATCH endpoint — only through `closeVoting()`, which tallies real votes
  first.
- `assertVoteAllowed` — a vote can only be cast while status is exactly
  `open_for_voting`.
- `tallyVotes` / `determineProposalOutcome` — pure vote-counting and
  simple-majority decision logic (`for > against`; ties and no-votes both
  fail closed to `rejected`).
- `generateResolutionNumber` — deterministic `RES-YYYYMM-XXXX` formatting.

All are dependency-free pure functions, unit-tested in `__tests__/`.

## API (mounted in `apps/web/app/api/v1/`)

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/v1/board-meetings` | `meetings:read` | list meetings |
| POST | `/api/v1/board-meetings` | `meetings:write` | schedule a meeting |
| GET | `/api/v1/board-meetings/:id` | `meetings:read` | fetch one meeting |
| PATCH | `/api/v1/board-meetings/:id` | `meetings:update` | update status / minutes URL |
| GET | `/api/v1/board-meetings/:id/proposals` | `proposals:read` | list a meeting's proposals |
| POST | `/api/v1/board-meetings/:id/proposals` | `proposals:write` | submit a proposal (starts as `draft`) |
| GET | `/api/v1/proposals/:id` | `proposals:read` | fetch one proposal |
| PATCH | `/api/v1/proposals/:id` | `proposals:update` | open for voting / withdraw |
| GET | `/api/v1/proposals/:id/votes` | `votes:read` | list votes + running tally |
| POST | `/api/v1/proposals/:id/votes` | `votes:write` | cast a vote |
| POST | `/api/v1/proposals/:id/close` | `proposals:update` + step-up | tally votes, decide approved/rejected |
| POST | `/api/v1/proposals/:id/resolution` | `resolutions:write` + step-up | issue the official resolution |
| GET | `/api/v1/resolutions` | `resolutions:read` | list all resolutions |

Closing a vote and issuing a resolution are both consequential, irreversible
board decisions, so — like recording a payment in `accounting` — they
require step-up authentication.

## Running tests

```bash
pnpm --filter @hoa/domain-governance test
```

## Next domain

`compliance` (audits, evidence, regulatory) — see the root `README.md`,
section "Adding a new domain". It will also introduce the generic
`documents`/`document_links` polymorphic pattern from the ERD that
`resident_documents` and `board_meetings.minutesUrl` currently simplify.
