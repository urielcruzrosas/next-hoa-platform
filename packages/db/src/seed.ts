import 'dotenv/config';
import { getDb, getRawSql } from './client';
import { tenants, roles, users } from './schema';

/**
 * Minimal Fase 0 seed: one demo tenant + a super-admin role so the
 * developer can log in and start building domains.
 * Run with: pnpm --filter @hoa/db exec tsx src/seed.ts
 */
async function main() {
  const db = getDb();

  const [tenant] = await db
    .insert(tenants)
    .values({ name: 'Demo HOA', slug: 'demo-hoa', status: 'trial' })
    .returning();

  const [adminRole] = await db
    .insert(roles)
    .values({
      tenantId: tenant.id,
      name: 'admin',
      description: 'Full access within the tenant',
      permissions: ['*'],
    })
    .returning();

  await db.insert(users).values({
    tenantId: tenant.id,
    email: 'admin@demo-hoa.test',
    fullName: 'Demo Admin',
    status: 'active',
  });

  console.log(`Seeded tenant "${tenant.slug}" with role "${adminRole.name}".`);
  await getRawSql().end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
