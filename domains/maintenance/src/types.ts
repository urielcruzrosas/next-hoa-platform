import { z } from 'zod';

// ---------- Vendors ----------

export const vendorServiceTypeSchema = z.enum([
  'plumbing',
  'electrical',
  'landscaping',
  'cleaning',
  'general_contractor',
  'security',
  'other',
]);
export const vendorStatusSchema = z.enum(['active', 'inactive', 'suspended']);

export const vendorSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(200),
  serviceType: vendorServiceTypeSchema,
  contactEmail: z.string().email().nullable(),
  contactPhone: z.string().max(30).nullable(),
  status: vendorStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Vendor = z.infer<typeof vendorSchema>;

export const createVendorSchema = z.object({
  name: z.string().min(1).max(200),
  serviceType: vendorServiceTypeSchema.default('other'),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().max(30).optional(),
});
export type CreateVendorInput = z.infer<typeof createVendorSchema>;

// ---------- Maintenance requests ----------

export const maintenanceRequestCategorySchema = z.enum([
  'plumbing',
  'electrical',
  'structural',
  'landscaping',
  'common_area',
  'other',
]);
export const maintenanceRequestPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
export const maintenanceRequestStatusSchema = z.enum([
  'open',
  'in_progress',
  'on_hold',
  'resolved',
  'cancelled',
]);

export const maintenanceRequestSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  unitId: z.string().uuid().nullable(),
  submittedBy: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().nullable(),
  category: maintenanceRequestCategorySchema,
  priority: maintenanceRequestPrioritySchema,
  status: maintenanceRequestStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type MaintenanceRequest = z.infer<typeof maintenanceRequestSchema>;

export const createMaintenanceRequestSchema = z.object({
  unitId: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  description: z.string().max(4000).optional(),
  category: maintenanceRequestCategorySchema.default('other'),
  priority: maintenanceRequestPrioritySchema.default('medium'),
});
export type CreateMaintenanceRequestInput = z.infer<typeof createMaintenanceRequestSchema>;

export const updateMaintenanceRequestStatusSchema = z.object({
  status: maintenanceRequestStatusSchema,
});
export type UpdateMaintenanceRequestStatusInput = z.infer<
  typeof updateMaintenanceRequestStatusSchema
>;

// ---------- Work orders ----------

export const workOrderStatusSchema = z.enum([
  'pending',
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
]);

export const workOrderSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  maintenanceRequestId: z.string().uuid(),
  vendorId: z.string().uuid().nullable(),
  status: workOrderStatusSchema,
  scheduledDate: z.coerce.date().nullable(),
  completedDate: z.coerce.date().nullable(),
  costEstimateCents: z.number().int().nonnegative().nullable(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type WorkOrder = z.infer<typeof workOrderSchema>;

export const createWorkOrderSchema = z.object({
  vendorId: z.string().uuid().optional(),
  scheduledDate: z.coerce.date().optional(),
  costEstimateCents: z.number().int().nonnegative().optional(),
  notes: z.string().max(2000).optional(),
});
export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;

export const updateWorkOrderStatusSchema = z.object({
  status: workOrderStatusSchema,
});
export type UpdateWorkOrderStatusInput = z.infer<typeof updateWorkOrderStatusSchema>;

// ---------- Maintenance assets (inventory) ----------

export const maintenanceAssetStatusSchema = z.enum(['in_service', 'under_repair', 'retired']);

export const maintenanceAssetSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(200),
  category: z.string().max(100).nullable(),
  serialNumber: z.string().max(100).nullable(),
  location: z.string().max(200).nullable(),
  status: maintenanceAssetStatusSchema,
  purchaseDate: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type MaintenanceAsset = z.infer<typeof maintenanceAssetSchema>;

export const createMaintenanceAssetSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.string().max(100).optional(),
  serialNumber: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  purchaseDate: z.coerce.date().optional(),
});
export type CreateMaintenanceAssetInput = z.infer<typeof createMaintenanceAssetSchema>;
