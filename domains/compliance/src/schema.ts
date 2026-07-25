/**
 * Compliance domain tables live in @hoa/db (packages/db/src/schema/
 * documents.ts, document-versions.ts, document-links.ts,
 * compliance-audits.ts, compliance-evidence.ts, violations.ts) so
 * migrations stay centralized — see domains/shared/README.md. Re-exported
 * here under the domain's own namespace.
 */
export {
  documents,
  documentStatusEnum,
  documentVersions,
  documentLinks,
  documentLinkEntityTypeEnum,
  complianceAudits,
  complianceAuditTypeEnum,
  complianceAuditStatusEnum,
  complianceEvidence,
  violations,
  violationStatusEnum,
} from '@hoa/db';
