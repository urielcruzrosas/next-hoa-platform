import { z } from 'zod';

// ---------- Documents ----------

export const documentStatusSchema = z.enum(['active', 'archived']);

export const documentSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(200),
  fileUrl: z.string().url(),
  fileType: z.string().nullable(),
  description: z.string().nullable(),
  uploadedBy: z.string().uuid(),
  status: documentStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Document = z.infer<typeof documentSchema>;

export const createDocumentSchema = z.object({
  name: z.string().min(1).max(200),
  fileUrl: z.string().url(),
  fileType: z.string().max(50).optional(),
  description: z.string().max(2000).optional(),
});
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;

// ---------- Document versions ----------

export const documentVersionSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  documentId: z.string().uuid(),
  versionNumber: z.number().int().positive(),
  fileUrl: z.string().url(),
  notes: z.string().nullable(),
  uploadedBy: z.string().uuid(),
  createdAt: z.coerce.date(),
});
export type DocumentVersion = z.infer<typeof documentVersionSchema>;

export const createDocumentVersionSchema = z.object({
  fileUrl: z.string().url(),
  notes: z.string().max(2000).optional(),
});
export type CreateDocumentVersionInput = z.infer<typeof createDocumentVersionSchema>;

// ---------- Document links (semi-polymorphic) ----------

export const documentLinkEntityTypeSchema = z.enum([
  'resident_profile',
  'maintenance_request',
  'invoice',
  'unit',
  'board_meeting',
  'violation',
]);

export const documentLinkSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  documentId: z.string().uuid(),
  entityType: documentLinkEntityTypeSchema,
  entityId: z.string().uuid(),
  linkedBy: z.string().uuid().nullable(),
  createdAt: z.coerce.date(),
});
export type DocumentLink = z.infer<typeof documentLinkSchema>;

export const createDocumentLinkSchema = z.object({
  entityType: documentLinkEntityTypeSchema,
  entityId: z.string().uuid(),
});
export type CreateDocumentLinkInput = z.infer<typeof createDocumentLinkSchema>;

// ---------- Compliance audits ----------

export const complianceAuditTypeSchema = z.enum(['regulatory', 'internal', 'financial', 'safety']);
export const complianceAuditStatusSchema = z.enum([
  'scheduled',
  'in_progress',
  'completed',
  'failed',
]);

export const complianceAuditSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  title: z.string().min(1).max(200),
  auditType: complianceAuditTypeSchema,
  scheduledDate: z.coerce.date(),
  completedDate: z.coerce.date().nullable(),
  status: complianceAuditStatusSchema,
  findings: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type ComplianceAudit = z.infer<typeof complianceAuditSchema>;

export const createComplianceAuditSchema = z.object({
  title: z.string().min(1).max(200),
  auditType: complianceAuditTypeSchema.default('internal'),
  scheduledDate: z.coerce.date(),
});
export type CreateComplianceAuditInput = z.infer<typeof createComplianceAuditSchema>;

export const updateComplianceAuditStatusSchema = z.object({
  status: complianceAuditStatusSchema,
  findings: z.string().max(4000).optional(),
});
export type UpdateComplianceAuditStatusInput = z.infer<typeof updateComplianceAuditStatusSchema>;

// ---------- Compliance evidence ----------

export const complianceEvidenceSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  auditId: z.string().uuid(),
  documentId: z.string().uuid(),
  description: z.string().nullable(),
  collectedBy: z.string().uuid(),
  collectedAt: z.coerce.date(),
});
export type ComplianceEvidence = z.infer<typeof complianceEvidenceSchema>;

export const createComplianceEvidenceSchema = z.object({
  documentId: z.string().uuid(),
  description: z.string().max(2000).optional(),
});
export type CreateComplianceEvidenceInput = z.infer<typeof createComplianceEvidenceSchema>;

// ---------- Violations ----------

export const violationStatusSchema = z.enum([
  'reported',
  'under_review',
  'resolved',
  'dismissed',
]);

export const violationSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  residentProfileId: z.string().uuid(),
  unitId: z.string().uuid().nullable(),
  violationType: z.string(),
  description: z.string(),
  status: violationStatusSchema,
  reportedBy: z.string().uuid(),
  reportedAt: z.coerce.date(),
  resolvedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Violation = z.infer<typeof violationSchema>;

export const createViolationSchema = z.object({
  residentProfileId: z.string().uuid(),
  unitId: z.string().uuid().optional(),
  violationType: z.string().min(1).max(100),
  description: z.string().min(1).max(4000),
});
export type CreateViolationInput = z.infer<typeof createViolationSchema>;

export const updateViolationStatusSchema = z.object({ status: violationStatusSchema });
export type UpdateViolationStatusInput = z.infer<typeof updateViolationStatusSchema>;
