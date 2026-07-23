import { getDb, users, withTenantScope } from '@hoa/db';
import { eq } from 'drizzle-orm';

export async function findUserById(tenantId: string, userId: string) {
  const db = getDb();
  const [user] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(users).where(eq(users.id, userId)),
  );
  return user ?? null;
}
