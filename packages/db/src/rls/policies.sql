-- =============================================================================
-- Row Level Security (RLS) policies — NexT HOA Platform
-- Applied automatically after migrations (see ../migrate.ts).
-- Zero Trust: the database itself refuses cross-tenant reads/writes even if
-- application-layer scoping is ever forgotten in a query.
-- =============================================================================

-- Enable RLS on every tenant-scoped table
ALTER TABLE tenants     ENABLE ROW LEVEL SECURITY;
ALTER TABLE users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs  ENABLE ROW LEVEL SECURITY;

-- The application sets app.tenant_id via set_config() at the start of every
-- request-scoped transaction (see ../../core/src/tenant-context.ts).
-- current_setting(..., true) returns NULL instead of raising if unset,
-- which makes the policy fail-closed (no tenant_id => no rows).

DROP POLICY IF EXISTS tenant_isolation_users ON users;
CREATE POLICY tenant_isolation_users ON users
  USING (tenant_id::text = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id::text = current_setting('app.tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_roles ON roles;
CREATE POLICY tenant_isolation_roles ON roles
  USING (
    tenant_id IS NULL -- system-wide roles are readable by all tenants
    OR tenant_id::text = current_setting('app.tenant_id', true)
  )
  WITH CHECK (tenant_id::text = current_setting('app.tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_user_roles ON user_roles;
CREATE POLICY tenant_isolation_user_roles ON user_roles
  USING (tenant_id::text = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id::text = current_setting('app.tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_audit_logs ON audit_logs;
CREATE POLICY tenant_isolation_audit_logs ON audit_logs
  USING (tenant_id::text = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id::text = current_setting('app.tenant_id', true));

-- audit_logs must be immutable: application role can INSERT/SELECT only.
-- Replace `hoa_app` with your actual application DB role.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'hoa_app') THEN
    REVOKE UPDATE, DELETE ON audit_logs FROM hoa_app;
  END IF;
END $$;

-- The `tenants` table itself is not tenant-scoped by tenant_id (it IS the tenant),
-- so no isolation policy is applied here. Access to it is controlled entirely
-- at the application layer (only super-admin roles may list all tenants).
