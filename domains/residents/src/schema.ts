/**
 * Residents domain tables are defined in @hoa/db (packages/db/src/schema/
 * units.ts, resident-profiles.ts, vehicles.ts, resident-documents.ts) so
 * migrations stay centralized — see domains/shared/README.md for why.
 * This file re-exports them under the domain's own namespace.
 */
export {
  units,
  unitStatusEnum,
  unitOwnershipEnum,
  residentProfiles,
  residentTypeEnum,
  residentStatusEnum,
  vehicles,
  residentDocuments,
  residentDocumentTypeEnum,
} from '@hoa/db';
