// @ts-nocheck
import { getRequestContext, recordAudit } from '@hoa/core';
import { ValidationError, NotFoundError } from '@hoa/core';
import * as repo from './repository';
import type {
  CreateDocumentInput,
  CreateDocumentVersionInput,
  CreateDocumentLinkInput,
  CreateComplianceAuditInput,
  UpdateComplianceAuditStatusInput,
  CreateComplianceEvidenceInput,
  CreateViolationInput,
} from './types';

// ---------- Pure business rules (dependency-free, unit-tested) ----------

const AUDIT_TRANSITIONS: Record<string, string[]> = {
  scheduled: ['in_progress', 'failed'],
  in_progress: ['completed', 'failed'],
  completed: [],
  failed: [],
};

export function assertAuditStatusTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = AUDIT_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition compliance audit from "${current}" to "${next}"`);
  }
}

const VIOLATION_TRANSITIONS: Record<string, string[]> = {
  reported: ['under_review', 'dismissed'],
  under_review: ['resolved', 'dismissed'],
  resolved: [],
  dismissed: [],
};

export function assertViolationStatusTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = VIOLATION_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition violation from "${current}" to "${next}"`);
  }
}

/** Next version number to append to a document's history: max(existing) + 1, or 1 if none. */
export function computeNextVersionNumber(existingVersions: { versionNumber: number }[]): number {
  if (existingVersions.length === 0) return 1;
  return Math.max(...existingVersions.map((v) => v.versionNumber)) + 1;
}

// ---------- Documents ----------

export async function listDocuments() {
  const ctx = getRequestContext();
  return repo.listDocuments(ctx.tenantId);
}

export async function getDocument(id: string) {
  const ctx = getRequestContext();
  const document = await repo.findDocumentById(ctx.tenantId, id);
  if (!document) throw new NotFoundError('Document not found');
  return document;
}

export async function createDocument(input: CreateDocumentInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to upload a document');

  const document = await repo.createDocument(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'document',
    entityId: document.id,
    action: 'create',
    before: null,
    after: document,
  });
  return document;
}

// ---------- Document versions ----------

export async function listDocumentVersions(documentId: string) {
  const ctx = getRequestContext();
  await getDocument(documentId);
  return repo.listDocumentVersions(ctx.tenantId, documentId);
}

export async function addDocumentVersion(documentId: string, input: CreateDocumentVersionInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to upload a version');

  await getDocument(documentId);
  const existing = await repo.listDocumentVersions(ctx.tenantId, documentId);
  const versionNumber = computeNextVersionNumber(existing);

  const version = await repo.createDocumentVersion(
    ctx.tenantId,
    documentId,
    versionNumber,
    input,
    ctx.userId,
  );

  await recordAudit({
    entityType: 'document_version',
    entityId: version.id,
    action: 'create',
    before: null,
    after: version,
  });
  return version;
}

// ---------- Document links ----------

export async function listDocumentLinksForDocument(documentId: string) {
  const ctx = getRequestContext();
  await getDocument(documentId);
  return repo.listDocumentLinksForDocument(ctx.tenantId, documentId);
}

export async function listDocumentsLinkedToEntity(entityType: string, entityId: string) {
  const ctx = getRequestContext();
  return repo.listDocumentLinksForEntity(ctx.tenantId, entityType, entityId);
}

export async function linkDocumentToEntity(documentId: string, input: CreateDocumentLinkInput) {
  const ctx = getRequestContext();

  await getDocument(documentId);

  const exists = await repo.entityExists(ctx.tenantId, input.entityType, input.entityId);
  if (!exists) {
    throw new ValidationError(
      `No ${input.entityType} found with id ${input.entityId} in this tenant`,
    );
  }

  const link = await repo.createDocumentLink(ctx.tenantId, documentId, input, ctx.userId);
  await recordAudit({
    entityType: 'document_link',
    entityId: link.id,
    action: 'create',
    before: null,
    after: link,
  });
  return link;
}

// ---------- Compliance audits ----------

export async function listComplianceAudits() {
  const ctx = getRequestContext();
  return repo.listComplianceAudits(ctx.tenantId);
}

export async function getComplianceAudit(id: string) {
  const ctx = getRequestContext();
  const audit = await repo.findComplianceAuditById(ctx.tenantId, id);
  if (!audit) throw new NotFoundError('Compliance audit not found');
  return audit;
}

export async function createComplianceAudit(input: CreateComplianceAuditInput) {
  const ctx = getRequestContext();
  const audit = await repo.createComplianceAudit(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'compliance_audit',
    entityId: audit.id,
    action: 'create',
    before: null,
    after: audit,
  });
  return audit;
}

export async function updateComplianceAuditStatus(
  id: string,
  input: UpdateComplianceAuditStatusInput,
) {
  const ctx = getRequestContext();
  const before = await getComplianceAudit(id);

  assertAuditStatusTransition(before.status, input.status);

  const after = await repo.updateComplianceAuditStatus(
    ctx.tenantId,
    id,
    input.status,
    input.findings,
    ctx.userId,
  );
  await recordAudit({
    entityType: 'compliance_audit',
    entityId: id,
    action: 'update',
    before,
    after,
  });
  return after;
}

// ---------- Compliance evidence ----------

export async function listEvidenceForAudit(auditId: string) {
  const ctx = getRequestContext();
  await getComplianceAudit(auditId);
  return repo.listEvidenceForAudit(ctx.tenantId, auditId);
}

export async function attachEvidence(auditId: string, input: CreateComplianceEvidenceInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to attach evidence');

  await getComplianceAudit(auditId);
  await getDocument(input.documentId); // ensures the document exists in this tenant

  const evidence = await repo.createComplianceEvidence(ctx.tenantId, auditId, input, ctx.userId);
  await recordAudit({
    entityType: 'compliance_evidence',
    entityId: evidence.id,
    action: 'create',
    before: null,
    after: evidence,
  });
  return evidence;
}

// ---------- Violations ----------

export async function listViolations(filters?: { residentProfileId?: string }) {
  const ctx = getRequestContext();
  return repo.listViolations(ctx.tenantId, filters);
}

export async function getViolation(id: string) {
  const ctx = getRequestContext();
  const violation = await repo.findViolationById(ctx.tenantId, id);
  if (!violation) throw new NotFoundError('Violation not found');
  return violation;
}

export async function createViolation(input: CreateViolationInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to report a violation');

  const violation = await repo.createViolation(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'violation',
    entityId: violation.id,
    action: 'create',
    before: null,
    after: violation,
  });
  return violation;
}

export async function updateViolationStatus(id: string, status: string) {
  const ctx = getRequestContext();
  const before = await getViolation(id);

  assertViolationStatusTransition(before.status, status);

  const after = await repo.updateViolationStatus(ctx.tenantId, id, status, ctx.userId);
  await recordAudit({ entityType: 'violation', entityId: id, action: 'update', before, after });
  return after;
}
