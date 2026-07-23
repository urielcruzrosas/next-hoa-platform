/**
 * RBAC/ABAC helpers. Permissions are plain strings, e.g. "maintenance:write",
 * "accounting:read", or "*" for full tenant admin — matches the `permissions`
 * jsonb column on the `roles` table (packages/db/src/schema/roles.ts).
 */
export function hasPermission(userPermissions: string[], required: string): boolean {
  if (userPermissions.includes('*')) return true;
  if (userPermissions.includes(required)) return true;

  // Support coarse-grained wildcards per domain, e.g. "maintenance:*"
  const [domain] = required.split(':');
  return userPermissions.includes(`${domain}:*`);
}

export function mergePermissions(roles: { permissions: string[] }[]): string[] {
  const set = new Set<string>();
  for (const role of roles) {
    for (const p of role.permissions) set.add(p);
  }
  return Array.from(set);
}
