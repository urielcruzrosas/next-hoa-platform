import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

/**
 * Run with: pnpm --filter @hoa/db migrate
 * Uses DATABASE_MIGRATIONS_URL (should be a privileged role) if set.
 */
async function main() {
  const connectionString =
    process.env.DATABASE_MIGRATIONS_URL ?? process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL / DATABASE_MIGRATIONS_URL not set');

  const sql = postgres(connectionString, { max: 1 });
  const db = drizzle(sql);

  console.log('Running migrations...');
  await migrate(db, { migrationsFolder: './migrations' });
  console.log('Migrations complete. Applying RLS policies...');

  const rlsSql = await import('node:fs/promises').then((fs) =>
    fs.readFile(new URL('./rls/policies.sql', import.meta.url), 'utf-8'),
  );
  await sql.unsafe(rlsSql);
  console.log('RLS policies applied.');

  await sql.end();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
