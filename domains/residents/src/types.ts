import { z } from 'zod';

// ---------- Units ----------

export const unitStatusSchema = z.enum(['active', 'inactive', 'under_renovation']);
export const unitOwnershipTypeSchema = z.enum(['owned', 'rented']);

export const unitSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  unitNumber: z.string().min(1).max(50),
  addressLine: z.string().max(300).nullable(),
  floor: z.string().max(20).nullable(),
  sqft: z.number().int().positive().nullable(),
  ownershipType: unitOwnershipTypeSchema,
  status: unitStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Unit = z.infer<typeof unitSchema>;

export const createUnitSchema = z.object({
  unitNumber: z.string().min(1).max(50),
  addressLine: z.string().max(300).optional(),
  floor: z.string().max(20).optional(),
  sqft: z.number().int().positive().optional(),
  ownershipType: unitOwnershipTypeSchema.default('owned'),
  status: unitStatusSchema.default('active'),
});
export type CreateUnitInput = z.infer<typeof createUnitSchema>;

// ---------- Resident profiles ----------

export const residentTypeSchema = z.enum(['owner', 'tenant', 'family_member']);
export const residentStatusSchema = z.enum(['active', 'inactive', 'moved_out']);

export const residentProfileSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  userId: z.string().uuid(),
  unitId: z.string().uuid(),
  residentType: residentTypeSchema,
  status: residentStatusSchema,
  moveInDate: z.coerce.date().nullable(),
  moveOutDate: z.coerce.date().nullable(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type ResidentProfile = z.infer<typeof residentProfileSchema>;

export const createResidentProfileSchema = z
  .object({
    userId: z.string().uuid(),
    unitId: z.string().uuid(),
    residentType: residentTypeSchema.default('owner'),
    moveInDate: z.coerce.date().optional(),
    moveOutDate: z.coerce.date().optional(),
    notes: z.string().max(2000).optional(),
  })
  .refine((data) => !data.moveOutDate || !data.moveInDate || data.moveOutDate >= data.moveInDate, {
    message: 'moveOutDate cannot be before moveInDate',
    path: ['moveOutDate'],
  });
export type CreateResidentProfileInput = z.infer<typeof createResidentProfileSchema>;

// ---------- Vehicles ----------

export const vehicleSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  residentProfileId: z.string().uuid(),
  make: z.string().min(1).max(100),
  model: z.string().min(1).max(100),
  year: z.number().int().min(1900).max(2100).nullable(),
  color: z.string().max(50).nullable(),
  licensePlate: z.string().min(1).max(20),
  parkingSpot: z.string().max(50).nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Vehicle = z.infer<typeof vehicleSchema>;

export const createVehicleSchema = z.object({
  make: z.string().min(1).max(100),
  model: z.string().min(1).max(100),
  year: z.number().int().min(1900).max(2100).optional(),
  color: z.string().max(50).optional(),
  licensePlate: z.string().min(1).max(20),
  parkingSpot: z.string().max(50).optional(),
});
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
