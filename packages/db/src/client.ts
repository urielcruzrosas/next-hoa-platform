import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

let _sql: postgres.Sql | undefined;
let _db: ReturnType<typeof drizzle<typeof schema>> | undefined;

/**
 * Lazily-created singleton Postgres connection + Drizzle client.
 * Never import `postgres` directly elsewhere in the app — always go through here
 * so tenant-scoping (see rls/helpers.ts) is applied consistently.
 */
export function getDb() {
  if (!_db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set. See .env.example.');
    }
    _sql = postgres(connectionString, {
      ssl: process.env.DATABASE_SSL === 'true' ? 'require' : false,
      max: 10,
    });
    _db = drizzle(_sql, { schema });
  }
  return _db;
}

export function getRawSql() {
  if (!_sql) getDb();
  return _sql!;
}

export type Database = ReturnType<typeof getDb>;
