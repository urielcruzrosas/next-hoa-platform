# domains/shared

Cross-cutting core entities: `tenants`, `users`, `roles`, `user_roles`, `audit_logs`.

This is the **reference pattern** every other domain (`residents`, `maintenance`,
`accounting`, ...) should follow when implemented in Fase 1:

```
domains/<name>/
├── package.json
├── tsconfig.json
├── src/
│   ├── schema.ts       # Drizzle tables (tenant-scoped, soft-delete + audit columns)
│   ├── types.ts         # Zod schemas + inferred types
│   ├── service.ts        # Business logic — the only layer api/ is allowed to call
│   ├── repository.ts     # Raw Drizzle queries, always via withTenantScope()
│   └── index.ts
├── api/                  # Next.js Route Handlers, mounted under apps/web/app/api
├── use-cases/             # One file per use-case for complex flows (optional)
└── events/                 # Domain events emitted for cross-domain integration
```

Golden rule from the master prompt: **"Un dominio = una carpeta completa y
funcional antes de empezar el siguiente."**
