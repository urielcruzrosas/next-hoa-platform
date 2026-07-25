import {
  getDb,
  withTenantScope,
  documents,
  documentVersions,
  documentLinks,
  complianceAudits,
  complianceEvidence,
  violations,
  residentProfiles,
  maintenanceRequests,
  invoices,
  units,
  boardMeetings,
} from '@hoa/db';
import { and, eq, isNull } from 'drizzle-orm';
import type {
  CreateDocumentInput,
  CreateDocumentVersionInput,
  CreateDocumentLinkInput,
  CreateComplianceAuditInput,
  CreateComplianceEvidenceInput,
  CreateViolationInput,
} from './types';

// ---------- Documents ----------

export async function listDocuments(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(documents).where(isNull(documents.deletedAt)),
  );
}

export async function findDocumentById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(documents).where(and(eq(documents.id, id), isNull(documents.deletedAt))),
  );
  return row ?? null;
}

export async function createDocument(
  tenantId: string,
  input: CreateDocumentInput,
  uploadedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(documents)
      .values({ tenantId, uploadedBy, createdBy: uploadedBy, ...input })
      .returning(),
  );
  return row;
}

// ---------- Document versions ----------

export async function listDocumentVersions(tenantId: string, documentId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(documentVersions).where(eq(documentVersions.documentId, documentId)),
  );
}

export async function createDocumentVersion(
  tenantId: string,
  documentId: string,
  versionNumber: number,
  input: CreateDocumentVersionInput,
  uploadedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(documentVersions)
      .values({ tenantId, documentId, versionNumber, uploadedBy, ...input })
      .returning(),
  );
  return row;
}

// ---------- Document links ----------

export async function listDocumentLinksForDocument(tenantId: string, documentId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(documentLinks).where(eq(documentLinks.documentId, documentId)),
  );
}

export async function listDocumentLinksForEntity(
  tenantId: string,
  entityType: string,
  entityId: string,
) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(documentLinks)
      .where(
        and(
          eq(documentLinks.entityType, entityType as (typeof documentLinks.entityType.enumValues)[number]),
          eq(documentLinks.entityId, entityId),
        ),
      ),
  );
}

export async function createDocumentLink(
  tenantId: string,
  documentId: string,
  input: CreateDocumentLinkInput,
  linkedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(documentLinks).values({ tenantId, documentId, linkedBy, ...input }).returning(),
  );
  return row;
}

/**
 * Since (entityType, entityId) isn't a real FK (see document-links.ts),
 * existence is checked here with a small per-type dispatch — this is the
 * one place in the codebase that has to know about every linkable entity.
 */
export async function entityExists(tenantId: string, entityType: string, entityId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, async (tx) => {
    switch (entityType) {
      case 'resident_profile': {
        const [row] = await tx
          .select({ id: residentProfiles.id })
          .from(residentProfiles)
          .where(eq(residentProfiles.id, entityId));
        return Boolean(row);
      }
      case 'maintenance_request': {
        const [row] = await tx
          .select({ id: maintenanceRequests.id })
          .from(maintenanceRequests)
          .where(eq(maintenanceRequests.id, entityId));
        return Boolean(row);
      }
      case 'invoice': {
        const [row] = await tx
          .select({ id: invoices.id })
          .from(invoices)
          .where(eq(invoices.id, entityId));
        return Boolean(row);
      }
      case 'unit': {
        const [row] = await tx.select({ id: units.id }).from(units).where(eq(units.id, entityId));
        return Boolean(row);
      }
      case 'board_meeting': {
        const [row] = await tx
          .select({ id: boardMeetings.id })
          .from(boardMeetings)
          .where(eq(boardMeetings.id, entityId));
        return Boolean(row);
      }
      case 'violation': {
        const [row] = await tx
          .select({ id: violations.id })
          .from(violations)
          .where(eq(violations.id, entityId));
        return Boolean(row);
      }
      default:
        return false;
    }
  });
}

// ---------- Compliance audits ----------

export async function listComplianceAudits(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(complianceAudits).where(isNull(complianceAudits.deletedAt)),
  );
}

export async function findComplianceAuditById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(complianceAudits)
      .where(and(eq(complianceAudits.id, id), isNull(complianceAudits.deletedAt))),
  );
  return row ?? null;
}

export async function createComplianceAudit(
  tenantId: string,
  input: CreateComplianceAuditInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(complianceAudits).values({ tenantId, ...input, createdBy }).returning(),
  );
  return row;
}

export async function updateComplianceAuditStatus(
  tenantId: string,
  id: string,
  status: string,
  findings: string | undefined,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(complianceAudits)
      .set({
        status: status as (typeof complianceAudits.status.enumValues)[number],
        ...(findings ? { findings } : {}),
        completedDate:
          status === 'completed' || status === 'failed'
            ? new Date().toISOString().slice(0, 10)
            : undefined,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(complianceAudits.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Compliance evidence ----------

export async function listEvidenceForAudit(tenantId: string, auditId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(complianceEvidence).where(eq(complianceEvidence.auditId, auditId)),
  );
}

export async function createComplianceEvidence(
  tenantId: string,
  auditId: string,
  input: CreateComplianceEvidenceInput,
  collectedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(complianceEvidence)
      .values({ tenantId, auditId, collectedBy, ...input })
      .returning(),
  );
  return row;
}

// ---------- Violations ----------

export async function listViolations(tenantId: string, filters?: { residentProfileId?: string }) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) => {
    const conditions = [isNull(violations.deletedAt)];
    if (filters?.residentProfileId) {
      conditions.push(eq(violations.residentProfileId, filters.residentProfileId));
    }
    return tx
      .select()
      .from(violations)
      .where(and(...conditions));
  });
}

export async function findViolationById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(violations).where(and(eq(violations.id, id), isNull(violations.deletedAt))),
  );
  return row ?? null;
}

export async function createViolation(
  tenantId: string,
  input: CreateViolationInput,
  reportedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(violations)
      .values({ tenantId, reportedBy, createdBy: reportedBy, ...input })
      .returning(),
  );
  return row;
}

export async function updateViolationStatus(
  tenantId: string,
  id: string,
  status: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(violations)
      .set({
        status: status as (typeof violations.status.enumValues)[number],
        resolvedAt: status === 'resolved' || status === 'dismissed' ? new Date() : undefined,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(violations.id, id))
      .returning(),
  );
  return row ?? null;
}
