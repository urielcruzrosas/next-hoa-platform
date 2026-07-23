# NexT HOA Platform

Multi-tenant SaaS for Homeowners Associations — property management, residents,
board governance, maintenance, accounting, compliance, marketplace.

**Status: Fase 0 — base scaffolding.** Structure, core packages, Zero Trust
middleware, and the `shared` domain (reference pattern) are implemented.
Business domains (`residents`, `maintenance`, `accounting`, ...) are
placeholders to be built one at a time in Fase 1, following
[`domains/shared/README.md`](./domains/shared/README.md).

## Stack

| Layer | Technology |
|---|---|
| Monorepo | Turborepo + pnpm workspaces |
| App | Next.js 16 (App Router), TypeScript, Tailwind, shadcn/ui |
| DB | PostgreSQL + Drizzle ORM + Row Level Security |
| Auth | Auth.js v5 + WebAuthn + JWT (access + refresh rotation) + MFA-ready |
| Validation | Zod end-to-end |
| Data fetching | TanStack Query + Server Actions + Route Handlers |
| Security | Zero Trust middleware (see `packages/core`) |

## Architecture

```
next-hoa-platform/
├── apps/web/          Next.js app (UI + all API routes)
├── packages/
│   ├── ui/             shadcn/ui components + design system
│   ├── types/           Shared Zod schemas
│   ├── db/               Drizzle schema (tenants, users, roles, user_roles, audit_logs) + RLS
│   ├── core/               Tenant context (AsyncLocalStorage), Zero Trust middleware, audit, rate-limit, feature flags
│   ├── auth/                 Auth.js v5, JWT, WebAuthn, RBAC
│   ├── utils/                  env validation, logger, formatters
│   └── payments/                 Stripe/PayPal stub
├── domains/            One folder per business domain (DDD)
│   ├── shared/           Reference implementation — tenants/users/roles
│   ├── residents/, maintenance/, accounting/, governance/,
│   │   compliance/, marketplace/, portal/   ← Fase 1 placeholders
├── infra/
│   ├── docker/            Dockerfile.web, nginx.conf, docker-compose.n8n.yml
│   └── supabase/            RLS/migrations if you switch to Supabase-managed PG
├── docker-compose.yml   Platform VPS: web + postgres + redis + nginx
└── .env.example
```

### Zero Trust, in one paragraph

Every request to `/api/*` passes through `apps/web/middleware.ts`, which
verifies the JWT, resolves the tenant, and enforces rate limiting **before**
any Route Handler runs. The Route Handler rebuilds a `RequestContext` from
the headers middleware attached, runs inside `AsyncLocalStorage` via
`withRequestContext`, and can then call `requirePermission()` /
`requireStepUp()` from anywhere downstream without threading `tenantId`
through every function. Every DB write scoped to a tenant goes through
`withTenantScope()`, which sets `app.tenant_id` for Postgres RLS to enforce —
so even a forgotten `WHERE tenant_id = ...` can't leak data across tenants.
Every mutation calls `recordAudit()`, writing an immutable row to
`audit_logs`.

## Running locally

```bash
pnpm install

cp .env.example .env.local   # apps/web reads this
cp .env.example .env          # packages/db reads this (DATABASE_URL etc.)
# Generate real secrets:
openssl rand -base64 32   # run 4x for AUTH_SECRET, JWT_SIGNING_SECRET, JWT_REFRESH_PEPPER, CSRF_SECRET

# Start Postgres + Redis only (dev DB), via docker:
docker compose up -d postgres redis

pnpm db:generate   # generate SQL migration from schema
pnpm db:migrate    # apply migration + RLS policies
pnpm --filter @hoa/db exec tsx src/seed.ts   # optional: seed a demo tenant

pnpm dev           # http://localhost:3000
```

## Adding a new domain (Fase 1+)

1. Copy the shape of `domains/shared/` into `domains/<name>/`.
2. Define `src/schema.ts` (Drizzle tables — always `tenant_id` + the audit
   columns from `packages/db/src/schema/_columns.ts`), `src/types.ts` (Zod),
   `src/repository.ts` (raw queries via `withTenantScope`), `src/service.ts`
   (business logic + `recordAudit` calls).
3. Add the domain's tables to `packages/db/src/schema/index.ts` and add a
   matching RLS policy block in `packages/db/src/rls/policies.sql`.
4. Add Route Handlers under `apps/web/app/api/v1/<name>/` that call only
   `service.ts` (never `repository.ts` directly) and validate input with Zod.
5. Run `pnpm db:generate && pnpm db:migrate`.

Prompt template (from the original master prompt) to hand to an AI pair
programmer for each new domain:

> "Implementa completamente el dominio `<name>` siguiendo la arquitectura
> Zero Trust y el patrón establecido en `domains/shared`. Incluye schema,
> types, service, repository, 4-5 Route Handlers protegidos, y tests básicos."

## Deployment — two Hostinger VPS instances

This platform is designed for **two separate self-hosted VPS instances**:
one for the app + database, one for n8n automations/integrations. Keeping
them separate means an automation failure or resource spike in n8n never
affects the platform's availability, and vice versa.

### VPS #1 — Platform (Next.js + PostgreSQL)

Recommended minimum: **Hostinger KVM 2** (2 vCPU / 8GB RAM) — enough to run
Next.js + Postgres + Redis + nginx on one box for Fase 0/1. Move Postgres to
its own VPS or a managed provider (Neon/Supabase) once traffic grows.

1. **Provision the VPS** in the Hostinger panel: choose Ubuntu 24.04 LTS,
   set an SSH key (don't rely on password auth), note the public IP.
2. **Point DNS**: create an `A` record for your domain → the VPS IP.
3. **SSH in and install Docker**:
   ```bash
   ssh root@YOUR_VPS_IP
   curl -fsSL https://get.docker.com | sh
   apt-get install -y docker-compose-plugin
   ```
4. **Harden the box** (Zero Trust extends to infra):
   ```bash
   ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
   # Disable password SSH login in /etc/ssh/sshd_config, then: systemctl restart ssh
   ```
5. **Deploy the code**:
   ```bash
   git clone <your-repo-url> /opt/hoa-platform
   cd /opt/hoa-platform
   cp .env.example .env   # fill in real secrets — never commit these
   docker compose build web
   docker compose up -d
   ```
6. **Run migrations + RLS** (one-off, inside the running container or locally
   against the VPS's exposed Postgres port):
   ```bash
   docker compose exec web sh -c "cd packages/db && node --loader tsx src/migrate.ts"
   ```
7. **TLS**: use certbot against the nginx container (or Hostinger's free SSL
   if you point Hostinger's own proxy at it) — mount the resulting certs into
   `infra/docker/nginx.conf`'s `listen 443 ssl` block (add that block; the
   provided config is HTTP-only as a starting point).
8. **Verify**: `curl https://your-domain.com/api/health` → `{"status":"ok"}`.

### VPS #2 — n8n (automations & integrations)

Recommended minimum: **Hostinger KVM 1** (1 vCPU / 4GB RAM) is enough for
moderate automation load; Hostinger also offers a dedicated n8n VPS hosting
tier if you'd rather skip manual setup.

1. Provision a second, separate VPS (Ubuntu 24.04 LTS + Docker, same steps
   as above).
2. Copy `infra/docker/docker-compose.n8n.yml` and a `.env` (see the vars
   referenced inside that file: `N8N_HOST`, `N8N_BASIC_AUTH_USER`,
   `N8N_BASIC_AUTH_PASSWORD`, `N8N_DB_PASSWORD`) to this VPS.
3. Point a separate DNS `A` record (e.g. `n8n.your-domain.com`) at this
   VPS's IP, and put nginx/certbot in front of it the same way as VPS #1.
4. `docker compose -f docker-compose.n8n.yml up -d`.
5. In the platform's `.env` (VPS #1), set `N8N_WEBHOOK_BASE_URL` to this
   VPS's public URL so the platform can trigger n8n workflows, and generate
   an n8n API key for `N8N_API_KEY` if the platform needs to call n8n's REST
   API directly (as opposed to only webhooks).

### Keeping the two VPS instances in sync

- The platform never needs direct DB access to n8n's Postgres, or vice versa
  — they only talk over HTTPS webhooks/API calls. Firewall each VPS to only
  accept inbound 80/443 (+ SSH) from the internet; there's no need for the
  two VPS instances to reach each other's Postgres ports.
- Back up both `postgres_data` (platform) and `n8n_data` + `n8n_postgres_data`
  (n8n) volumes independently — a `cron` job running `docker exec ... pg_dump`
  to a remote/off-VPS location is the minimum viable setup.

## Next steps

- Implement `domains/shared`'s real auth flow: password hashing + login in
  `packages/auth/src/auth.config.ts`'s `authorize()` (currently a stub).
- Add the `refresh_tokens` table (contract already defined in
  `packages/auth/src/refresh-tokens.ts`) and wire rotation + reuse detection.
- Pick the first Fase 1 domain (the plan recommends `residents`) and follow
  "Adding a new domain" above.
- Swap `InMemoryRateLimiter` (`packages/core/src/rate-limit.ts`) for a
  Redis-backed limiter before running more than one `web` container replica.
