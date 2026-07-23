import { z } from 'zod';

export const auditActionSchema = z.enum([
  'create',
  'update',
  'delete',
  'read_sensitive',
  'login',
  'logout',
  'login_failed',
  'permission_denied',
  'step_up_verified',
]);
export type AuditAction = z.infer<typeof auditActionSchema>;

export const auditLogSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  actorId: z.string().uuid().nullable(),
  entityType: z.string().min(1).max(100),
  entityId: z.string().min(1).max(200),
  action: auditActionSchema,
  before: z.record(z.unknown()).nullable(),
  after: z.record(z.unknown()).nullable(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.coerce.date(),
});
export type AuditLog = z.infer<typeof auditLogSchema>;

export const createAuditLogSchema = auditLogSchema.omit({ id: true, createdAt: true });
export type CreateAuditLogInput = z.infer<typeof createAuditLogSchema>;
