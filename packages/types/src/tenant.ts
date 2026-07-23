import { z } from 'zod';

export const tenantStatusSchema = z.enum(['active', 'suspended', 'trial', 'cancelled']);
export type TenantStatus = z.infer<typeof tenantStatusSchema>;

export const tenantSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100),
  status: tenantStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Tenant = z.infer<typeof tenantSchema>;

export const createTenantSchema = tenantSchema.pick({ name: true, slug: true });
export type CreateTenantInput = z.infer<typeof createTenantSchema>;
