/**
 * The `shared` domain re-exports the core tables from @hoa/db instead of
 * defining its own — tenant/user/role/audit_log are cross-cutting and live
 * in packages/db so every other domain can import them without depending
 * on domains/shared directly (avoids circular domain dependencies).
 */
export { tenants, users, roles, userRoles, auditLogs } from '@hoa/db';
