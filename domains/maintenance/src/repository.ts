import {
  getDb,
  withTenantScope,
  vendors,
  maintenanceRequests,
  workOrders,
  maintenanceAssets,
} from '@hoa/db';
import { and, eq, isNull } from 'drizzle-orm';
import type {
  CreateVendorInput,
  CreateMaintenanceRequestInput,
  CreateWorkOrderInput,
  CreateMaintenanceAssetInput,
} from './types';

// ---------- Vendors ----------

export async function listVendors(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(vendors).where(isNull(vendors.deletedAt)),
  );
}

export async function createVendor(tenantId: string, input: CreateVendorInput, createdBy: string | null) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(vendors).values({ tenantId, ...input, createdBy }).returning(),
  );
  return row;
}

// ---------- Maintenance requests ----------

export async function listMaintenanceRequests(
  tenantId: string,
  filters?: { unitId?: string; status?: string },
) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) => {
    const conditions = [isNull(maintenanceRequests.deletedAt)];
    if (filters?.unitId) conditions.push(eq(maintenanceRequests.unitId, filters.unitId));
    if (filters?.status) {
      conditions.push(eq(maintenanceRequests.status, filters.status as (typeof maintenanceRequests.status.enumValues)[number]));
    }
    return tx
      .select()
      .from(maintenanceRequests)
      .where(and(...conditions));
  });
}

export async function findMaintenanceRequestById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(maintenanceRequests)
      .where(and(eq(maintenanceRequests.id, id), isNull(maintenanceRequests.deletedAt))),
  );
  return row ?? null;
}

export async function createMaintenanceRequest(
  tenantId: string,
  input: CreateMaintenanceRequestInput,
  submittedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(maintenanceRequests)
      .values({ tenantId, submittedBy, createdBy: submittedBy, ...input })
      .returning(),
  );
  return row;
}

export async function updateMaintenanceRequestStatus(
  tenantId: string,
  id: string,
  status: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(maintenanceRequests)
      .set({
        status: status as (typeof maintenanceRequests.status.enumValues)[number],
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(maintenanceRequests.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Work orders ----------

export async function findWorkOrderByRequestId(tenantId: string, maintenanceRequestId: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(workOrders)
      .where(
        and(
          eq(workOrders.maintenanceRequestId, maintenanceRequestId),
          isNull(workOrders.deletedAt),
        ),
      ),
  );
  return row ?? null;
}

export async function findWorkOrderById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(workOrders).where(and(eq(workOrders.id, id), isNull(workOrders.deletedAt))),
  );
  return row ?? null;
}

export async function createWorkOrder(
  tenantId: string,
  maintenanceRequestId: string,
  input: CreateWorkOrderInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(workOrders)
      .values({
        tenantId,
        maintenanceRequestId,
        vendorId: input.vendorId,
        scheduledDate: input.scheduledDate ? input.scheduledDate.toISOString().slice(0, 10) : null,
        costEstimateCents: input.costEstimateCents,
        notes: input.notes,
        createdBy,
      })
      .returning(),
  );
  return row;
}

export async function updateWorkOrderStatus(
  tenantId: string,
  id: string,
  status: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(workOrders)
      .set({
        status: status as (typeof workOrders.status.enumValues)[number],
        completedDate: status === 'completed' ? new Date().toISOString().slice(0, 10) : undefined,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(workOrders.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Maintenance assets ----------

export async function listAssets(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(maintenanceAssets).where(isNull(maintenanceAssets.deletedAt)),
  );
}

export async function createAsset(
  tenantId: string,
  input: CreateMaintenanceAssetInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(maintenanceAssets)
      .values({
        tenantId,
        ...input,
        purchaseDate: input.purchaseDate ? input.purchaseDate.toISOString().slice(0, 10) : null,
        createdBy,
      })
      .returning(),
  );
  return row;
}
