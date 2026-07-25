// @ts-nocheck
import { getRequestContext, recordAudit } from '@hoa/core';
import { ValidationError, NotFoundError } from '@hoa/core';
import * as repo from './repository';
import type { CreateUnitInput, CreateResidentProfileInput, CreateVehicleInput } from './types';

/**
 * Pure business rule, kept outside of any DB/context dependency so it's
 * trivially unit-testable (see __tests__/resident-dates.test.ts).
 * Re-validated here even though the Zod schema in types.ts already checks
 * this at the API boundary, since service.ts may be called directly by
 * other domains later (e.g. a future "move" use-case) that bypass the API
 * layer's Zod parsing.
 */
export function assertResidentDatesValid(moveInDate?: Date | null, moveOutDate?: Date | null) {
  if (moveInDate && moveOutDate && moveOutDate < moveInDate) {
    throw new ValidationError('moveOutDate cannot be before moveInDate');
  }
}

// ---------- Units ----------

export async function listUnits() {
  const ctx = getRequestContext();
  return repo.listUnits(ctx.tenantId);
}

export async function createUnit(input: CreateUnitInput) {
  const ctx = getRequestContext();
  const unit = await repo.createUnit(ctx.tenantId, input, ctx.userId);

  await recordAudit({
    entityType: 'unit',
    entityId: unit.id,
    action: 'create',
    before: null,
    after: unit,
  });

  return unit;
}

// ---------- Resident profiles ----------

export async function listResidentProfiles(filters?: { unitId?: string }) {
  const ctx = getRequestContext();
  return repo.listResidentProfiles(ctx.tenantId, filters);
}

export async function getResidentProfile(id: string) {
  const ctx = getRequestContext();
  const profile = await repo.findResidentProfileById(ctx.tenantId, id);
  if (!profile) throw new NotFoundError('Resident profile not found');
  return profile;
}

export async function createResidentProfile(input: CreateResidentProfileInput) {
  const ctx = getRequestContext();

  assertResidentDatesValid(input.moveInDate ?? null, input.moveOutDate ?? null);

  const unit = await repo.findUnitById(ctx.tenantId, input.unitId);
  if (!unit) throw new ValidationError('unitId does not reference an existing unit');

  const profile = await repo.createResidentProfile(ctx.tenantId, input, ctx.userId);

  await recordAudit({
    entityType: 'resident_profile',
    entityId: profile.id,
    action: 'create',
    before: null,
    after: profile,
  });

  return profile;
}

export async function deleteResidentProfile(id: string) {
  const ctx = getRequestContext();

  const before = await repo.findResidentProfileById(ctx.tenantId, id);
  if (!before) throw new NotFoundError('Resident profile not found');

  const after = await repo.softDeleteResidentProfile(ctx.tenantId, id, ctx.userId);

  await recordAudit({
    entityType: 'resident_profile',
    entityId: id,
    action: 'delete',
    before,
    after,
  });

  return after;
}

// ---------- Vehicles ----------

export async function listVehiclesByResident(residentProfileId: string) {
  const ctx = getRequestContext();
  // Confirms the profile belongs to this tenant (and exists) before listing.
  await getResidentProfile(residentProfileId);
  return repo.listVehiclesByResident(ctx.tenantId, residentProfileId);
}

export async function addVehicleToResident(residentProfileId: string, input: CreateVehicleInput) {
  const ctx = getRequestContext();
  await getResidentProfile(residentProfileId);

  const vehicle = await repo.createVehicle(ctx.tenantId, residentProfileId, input, ctx.userId);

  await recordAudit({
    entityType: 'vehicle',
    entityId: vehicle.id,
    action: 'create',
    before: null,
    after: vehicle,
  });

  return vehicle;
}
