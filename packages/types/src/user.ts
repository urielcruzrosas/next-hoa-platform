import { z } from 'zod';

export const userStatusSchema = z.enum(['active', 'invited', 'disabled']);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const userSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(1).max(200),
  status: userStatusSchema,
  mfaEnabled: z.boolean().default(false),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type User = z.infer<typeof userSchema>;

export const createUserSchema = userSchema.pick({
  tenantId: true,
  email: true,
  fullName: true,
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const roleSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid().nullable(), // null = system-wide role
  name: z.string().min(1).max(100),
  description: z.string().nullable(),
  permissions: z.array(z.string()),
  createdAt: z.coerce.date(),
});
export type Role = z.infer<typeof roleSchema>;

export const userRoleSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  userId: z.string().uuid(),
  roleId: z.string().uuid(),
  createdAt: z.coerce.date(),
});
export type UserRole = z.infer<typeof userRoleSchema>;
