import { getDb, withTenantScope, units, residentProfiles, vehicles } from '@hoa/db';
import { and, eq, isNull } from 'drizzle-orm';
import type { CreateUnitInput, CreateResidentProfileInput, CreateVehicleInput } from './types';

/**
 * Raw Drizzle queries only — no business rules, no audit calls. Every query
 * goes through withTenantScope() so RLS enforces isolation even if a WHERE
 * clause here is ever wrong. service.ts is the only layer allowed to call
 * this file directly.
 */

// ---------- Units ----------

export async function listUnits(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(units).where(isNull(units.deletedAt)),
  );
}

export async function createUnit(tenantId: string, input: CreateUnitInput, createdBy: string | null) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(units)
      .values({ tenantId, ...input, createdBy })
      .returning(),
  );
  return row;
}

export async function findUnitById(tenantId: string, unitId: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(units).where(and(eq(units.id, unitId), isNull(units.deletedAt))),
  );
  return row ?? null;
}

// ---------- Resident profiles ----------

export async function listResidentProfiles(tenantId: string, filters?: { unitId?: string }) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) => {
    const conditions = [isNull(residentProfiles.deletedAt)];
    if (filters?.unitId) conditions.push(eq(residentProfiles.unitId, filters.unitId));
    return tx
      .select()
      .from(residentProfiles)
      .where(and(...conditions));
  });
}

export async function findResidentProfileById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(residentProfiles)
      .where(and(eq(residentProfiles.id, id), isNull(residentProfiles.deletedAt))),
  );
  return row ?? null;
}

export async function createResidentProfile(
  tenantId: string,
  input: CreateResidentProfileInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(residentProfiles)
      .values({
        tenantId,
        userId: input.userId,
        unitId: input.unitId,
        residentType: input.residentType,
        moveInDate: input.moveInDate ? input.moveInDate.toISOString().slice(0, 10) : null,
        moveOutDate: input.moveOutDate ? input.moveOutDate.toISOString().slice(0, 10) : null,
        notes: input.notes ?? null,
        createdBy,
      })
      .returning(),
  );
  return row;
}

export async function softDeleteResidentProfile(
  tenantId: string,
  id: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(residentProfiles)
      .set({ deletedAt: new Date(), status: 'inactive', updatedBy, updatedAt: new Date() })
      .where(eq(residentProfiles.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Vehicles ----------

export async function listVehiclesByResident(tenantId: string, residentProfileId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.residentProfileId, residentProfileId), isNull(vehicles.deletedAt))),
  );
}

export async function createVehicle(
  tenantId: string,
  residentProfileId: string,
  input: CreateVehicleInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(vehicles)
      .values({ tenantId, residentProfileId, ...input, createdBy })
      .returning(),
  );
  return row;
}
