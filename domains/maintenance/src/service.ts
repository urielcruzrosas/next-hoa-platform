// @ts-nocheck
import { getRequestContext, recordAudit } from '@hoa/core';
import { ValidationError, NotFoundError } from '@hoa/core';
import * as repo from './repository';
import type {
  CreateVendorInput,
  CreateMaintenanceRequestInput,
  CreateWorkOrderInput,
  CreateMaintenanceAssetInput,
} from './types';

/**
 * Pure state-machine rules, kept dependency-free so they're trivially
 * unit-testable (see __tests__/status-transitions.test.ts) without a DB.
 */
const REQUEST_TRANSITIONS: Record<string, string[]> = {
  open: ['in_progress', 'on_hold', 'cancelled'],
  in_progress: ['on_hold', 'resolved', 'cancelled'],
  on_hold: ['in_progress', 'cancelled'],
  resolved: [],
  cancelled: [],
};

export function assertMaintenanceRequestTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = REQUEST_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition maintenance request from "${current}" to "${next}"`);
  }
}

const WORK_ORDER_TRANSITIONS: Record<string, string[]> = {
  pending: ['scheduled', 'cancelled'],
  scheduled: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function assertWorkOrderTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = WORK_ORDER_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition work order from "${current}" to "${next}"`);
  }
}

// ---------- Vendors ----------

export async function listVendors() {
  const ctx = getRequestContext();
  return repo.listVendors(ctx.tenantId);
}

export async function createVendor(input: CreateVendorInput) {
  const ctx = getRequestContext();
  const vendor = await repo.createVendor(ctx.tenantId, input, ctx.userId);
  await recordAudit({ entityType: 'vendor', entityId: vendor.id, action: 'create', before: null, after: vendor });
  return vendor;
}

// ---------- Maintenance requests ----------

export async function listMaintenanceRequests(filters?: { unitId?: string; status?: string }) {
  const ctx = getRequestContext();
  return repo.listMaintenanceRequests(ctx.tenantId, filters);
}

export async function getMaintenanceRequest(id: string) {
  const ctx = getRequestContext();
  const request = await repo.findMaintenanceRequestById(ctx.tenantId, id);
  if (!request) throw new NotFoundError('Maintenance request not found');
  return request;
}

export async function createMaintenanceRequest(input: CreateMaintenanceRequestInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to submit a request');

  const request = await repo.createMaintenanceRequest(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'maintenance_request',
    entityId: request.id,
    action: 'create',
    before: null,
    after: request,
  });
  return request;
}

export async function updateMaintenanceRequestStatus(id: string, status: string) {
  const ctx = getRequestContext();
  const before = await getMaintenanceRequest(id);

  assertMaintenanceRequestTransition(before.status, status);

  const after = await repo.updateMaintenanceRequestStatus(ctx.tenantId, id, status, ctx.userId);
  await recordAudit({
    entityType: 'maintenance_request',
    entityId: id,
    action: 'update',
    before,
    after,
  });
  return after;
}

// ---------- Work orders ----------

export async function createWorkOrderForRequest(
  maintenanceRequestId: string,
  input: CreateWorkOrderInput,
) {
  const ctx = getRequestContext();

  await getMaintenanceRequest(maintenanceRequestId); // ensures it exists in this tenant

  const existing = await repo.findWorkOrderByRequestId(ctx.tenantId, maintenanceRequestId);
  if (existing) {
    throw new ValidationError('A work order already exists for this maintenance request');
  }

  const workOrder = await repo.createWorkOrder(ctx.tenantId, maintenanceRequestId, input, ctx.userId);
  await recordAudit({
    entityType: 'work_order',
    entityId: workOrder.id,
    action: 'create',
    before: null,
    after: workOrder,
  });
  return workOrder;
}

export async function updateWorkOrderStatus(id: string, status: string) {
  const ctx = getRequestContext();

  const before = await repo.findWorkOrderById(ctx.tenantId, id);
  if (!before) throw new NotFoundError('Work order not found');

  assertWorkOrderTransition(before.status, status);

  const after = await repo.updateWorkOrderStatus(ctx.tenantId, id, status, ctx.userId);
  await recordAudit({ entityType: 'work_order', entityId: id, action: 'update', before, after });
  return after;
}

// ---------- Maintenance assets (inventory) ----------

export async function listAssets() {
  const ctx = getRequestContext();
  return repo.listAssets(ctx.tenantId);
}

export async function createAsset(input: CreateMaintenanceAssetInput) {
  const ctx = getRequestContext();
  const asset = await repo.createAsset(ctx.tenantId, input, ctx.userId);
  await recordAudit({ entityType: 'maintenance_asset', entityId: asset.id, action: 'create', before: null, after: asset });
  return asset;
}
