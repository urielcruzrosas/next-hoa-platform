import { relations } from 'drizzle-orm';
import { tenants } from './tenants';
import { users } from './users';
import { roles } from './roles';
import { userRoles } from './user-roles';
import { auditLogs } from './audit-logs';
import { units } from './units';
import { residentProfiles } from './resident-profiles';
import { vehicles } from './vehicles';
import { residentDocuments } from './resident-documents';
import { vendors } from './vendors';
import { vendorContracts } from './vendor-contracts';
import { maintenanceRequests } from './maintenance-requests';
import { workOrders } from './work-orders';
import { maintenanceAssets } from './maintenance-assets';
import { workOrderAssets } from './work-order-assets';
import { assessments } from './assessments';
import { invoices } from './invoices';
import { payments } from './payments';
import { budgets } from './budgets';
import { budgetLines } from './budget-lines';
import { ledgerEntries } from './ledger-entries';
import { boardMeetings } from './board-meetings';
import { proposals } from './proposals';
import { votes } from './votes';
import { resolutions } from './resolutions';
import { documents } from './documents';
import { documentVersions } from './document-versions';
import { documentLinks } from './document-links';
import { complianceAudits } from './compliance-audits';
import { complianceEvidence } from './compliance-evidence';
import { violations } from './violations';
// import { marketplaceListings } from './marketplace-listings';
// import { bids } from './bids';
// import { orders } from './orders';

export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  roles: many(roles),
  auditLogs: many(auditLogs),
  units: many(units),
  residentProfiles: many(residentProfiles),
  vendors: many(vendors),
  maintenanceRequests: many(maintenanceRequests),
  maintenanceAssets: many(maintenanceAssets),
  assessments: many(assessments),
  invoices: many(invoices),
  budgets: many(budgets),
  boardMeetings: many(boardMeetings),
  documents: many(documents),
  complianceAudits: many(complianceAudits),
  violations: many(violations),
//  marketplaceListings: many(marketplaceListings),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
  userRoles: many(userRoles),
  residentProfiles: many(residentProfiles),
  submittedMaintenanceRequests: many(maintenanceRequests),
  proposedProposals: many(proposals),
  votes: many(votes),
  uploadedDocuments: many(documents),
  reportedViolations: many(violations),
// postedListings: many(marketplaceListings),
}));

export const rolesRelations = relations(roles, ({ one, many }) => ({
  tenant: one(tenants, { fields: [roles.tenantId], references: [tenants.id] }),
  userRoles: many(userRoles),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  tenant: one(tenants, { fields: [userRoles.tenantId], references: [tenants.id] }),
  user: one(users, { fields: [userRoles.userId], references: [users.id] }),
  role: one(roles, { fields: [userRoles.roleId], references: [roles.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  tenant: one(tenants, { fields: [auditLogs.tenantId], references: [tenants.id] }),
}));

export const unitsRelations = relations(units, ({ one, many }) => ({
  tenant: one(tenants, { fields: [units.tenantId], references: [tenants.id] }),
  residentProfiles: many(residentProfiles),
  maintenanceRequests: many(maintenanceRequests),
  invoices: many(invoices),
}));

export const residentProfilesRelations = relations(residentProfiles, ({ one, many }) => ({
  tenant: one(tenants, { fields: [residentProfiles.tenantId], references: [tenants.id] }),
  user: one(users, { fields: [residentProfiles.userId], references: [users.id] }),
  unit: one(units, { fields: [residentProfiles.unitId], references: [units.id] }),
  vehicles: many(vehicles),
  documents: many(residentDocuments),
  violations: many(violations),
}));

export const vehiclesRelations = relations(vehicles, ({ one }) => ({
  tenant: one(tenants, { fields: [vehicles.tenantId], references: [tenants.id] }),
  residentProfile: one(residentProfiles, {
    fields: [vehicles.residentProfileId],
    references: [residentProfiles.id],
  }),
}));

export const residentDocumentsRelations = relations(residentDocuments, ({ one }) => ({
  tenant: one(tenants, { fields: [residentDocuments.tenantId], references: [tenants.id] }),
  residentProfile: one(residentProfiles, {
    fields: [residentDocuments.residentProfileId],
    references: [residentProfiles.id],
  }),
}));

// ---------- maintenance domain ----------

export const vendorsRelations = relations(vendors, ({ one, many }) => ({
  tenant: one(tenants, { fields: [vendors.tenantId], references: [tenants.id] }),
  contracts: many(vendorContracts),
  workOrders: many(workOrders),
// bids: many(bids),
// orders: many(orders),
}));

export const vendorContractsRelations = relations(vendorContracts, ({ one }) => ({
  tenant: one(tenants, { fields: [vendorContracts.tenantId], references: [tenants.id] }),
  vendor: one(vendors, { fields: [vendorContracts.vendorId], references: [vendors.id] }),
}));

export const maintenanceRequestsRelations = relations(maintenanceRequests, ({ one }) => ({
  tenant: one(tenants, { fields: [maintenanceRequests.tenantId], references: [tenants.id] }),
  unit: one(units, { fields: [maintenanceRequests.unitId], references: [units.id] }),
  submitter: one(users, { fields: [maintenanceRequests.submittedBy], references: [users.id] }),
  workOrder: one(workOrders, {
    fields: [maintenanceRequests.id],
    references: [workOrders.maintenanceRequestId],
  }),
}));

export const workOrdersRelations = relations(workOrders, ({ one, many }) => ({
  tenant: one(tenants, { fields: [workOrders.tenantId], references: [tenants.id] }),
  maintenanceRequest: one(maintenanceRequests, {
    fields: [workOrders.maintenanceRequestId],
    references: [maintenanceRequests.id],
  }),
  vendor: one(vendors, { fields: [workOrders.vendorId], references: [vendors.id] }),
  assetLinks: many(workOrderAssets),
}));

export const maintenanceAssetsRelations = relations(maintenanceAssets, ({ one, many }) => ({
  tenant: one(tenants, { fields: [maintenanceAssets.tenantId], references: [tenants.id] }),
  workOrderLinks: many(workOrderAssets),
}));

export const workOrderAssetsRelations = relations(workOrderAssets, ({ one }) => ({
  tenant: one(tenants, { fields: [workOrderAssets.tenantId], references: [tenants.id] }),
  workOrder: one(workOrders, {
    fields: [workOrderAssets.workOrderId],
    references: [workOrders.id],
  }),
  asset: one(maintenanceAssets, {
    fields: [workOrderAssets.assetId],
    references: [maintenanceAssets.id],
  }),
}));

// ---------- accounting domain ----------

export const assessmentsRelations = relations(assessments, ({ one, many }) => ({
  tenant: one(tenants, { fields: [assessments.tenantId], references: [tenants.id] }),
  invoices: many(invoices),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  tenant: one(tenants, { fields: [invoices.tenantId], references: [tenants.id] }),
  unit: one(units, { fields: [invoices.unitId], references: [units.id] }),
  user: one(users, { fields: [invoices.userId], references: [users.id] }),
  assessment: one(assessments, { fields: [invoices.assessmentId], references: [assessments.id] }),
  maintenanceRequest: one(maintenanceRequests, {
    fields: [invoices.maintenanceRequestId],
    references: [maintenanceRequests.id],
  }),
  payments: many(payments),
  ledgerEntries: many(ledgerEntries),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  tenant: one(tenants, { fields: [payments.tenantId], references: [tenants.id] }),
  invoice: one(invoices, { fields: [payments.invoiceId], references: [invoices.id] }),
  ledgerEntries: many(ledgerEntries),
}));

export const budgetsRelations = relations(budgets, ({ one, many }) => ({
  tenant: one(tenants, { fields: [budgets.tenantId], references: [tenants.id] }),
  lines: many(budgetLines),
}));

export const budgetLinesRelations = relations(budgetLines, ({ one, many }) => ({
  tenant: one(tenants, { fields: [budgetLines.tenantId], references: [tenants.id] }),
  budget: one(budgets, { fields: [budgetLines.budgetId], references: [budgets.id] }),
  ledgerEntries: many(ledgerEntries),
}));

export const ledgerEntriesRelations = relations(ledgerEntries, ({ one }) => ({
  tenant: one(tenants, { fields: [ledgerEntries.tenantId], references: [tenants.id] }),
  invoice: one(invoices, { fields: [ledgerEntries.invoiceId], references: [invoices.id] }),
  payment: one(payments, { fields: [ledgerEntries.paymentId], references: [payments.id] }),
  budgetLine: one(budgetLines, {
    fields: [ledgerEntries.budgetLineId],
    references: [budgetLines.id],
  }),
}));

// ---------- governance domain ----------

export const boardMeetingsRelations = relations(boardMeetings, ({ one, many }) => ({
  tenant: one(tenants, { fields: [boardMeetings.tenantId], references: [tenants.id] }),
  proposals: many(proposals),
}));

export const proposalsRelations = relations(proposals, ({ one, many }) => ({
  tenant: one(tenants, { fields: [proposals.tenantId], references: [tenants.id] }),
  boardMeeting: one(boardMeetings, {
    fields: [proposals.boardMeetingId],
    references: [boardMeetings.id],
  }),
  proposer: one(users, { fields: [proposals.proposedBy], references: [users.id] }),
  votes: many(votes),
  resolution: one(resolutions, {
    fields: [proposals.id],
    references: [resolutions.proposalId],
  }),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  tenant: one(tenants, { fields: [votes.tenantId], references: [tenants.id] }),
  proposal: one(proposals, { fields: [votes.proposalId], references: [proposals.id] }),
  user: one(users, { fields: [votes.userId], references: [users.id] }),
}));

export const resolutionsRelations = relations(resolutions, ({ one }) => ({
  tenant: one(tenants, { fields: [resolutions.tenantId], references: [tenants.id] }),
  proposal: one(proposals, { fields: [resolutions.proposalId], references: [proposals.id] }),
}));

// ---------- compliance domain ----------

export const documentsRelations = relations(documents, ({ one, many }) => ({
  tenant: one(tenants, { fields: [documents.tenantId], references: [tenants.id] }),
  uploader: one(users, { fields: [documents.uploadedBy], references: [users.id] }),
  versions: many(documentVersions),
  links: many(documentLinks),
  evidenceUses: many(complianceEvidence),
}));

export const documentVersionsRelations = relations(documentVersions, ({ one }) => ({
  tenant: one(tenants, { fields: [documentVersions.tenantId], references: [tenants.id] }),
  document: one(documents, { fields: [documentVersions.documentId], references: [documents.id] }),
  uploader: one(users, { fields: [documentVersions.uploadedBy], references: [users.id] }),
}));

export const documentLinksRelations = relations(documentLinks, ({ one }) => ({
  tenant: one(tenants, { fields: [documentLinks.tenantId], references: [tenants.id] }),
  document: one(documents, { fields: [documentLinks.documentId], references: [documents.id] }),
  linker: one(users, { fields: [documentLinks.linkedBy], references: [users.id] }),
}));

export const complianceAuditsRelations = relations(complianceAudits, ({ one, many }) => ({
  tenant: one(tenants, { fields: [complianceAudits.tenantId], references: [tenants.id] }),
  evidence: many(complianceEvidence),
}));

export const complianceEvidenceRelations = relations(complianceEvidence, ({ one }) => ({
  tenant: one(tenants, { fields: [complianceEvidence.tenantId], references: [tenants.id] }),
  audit: one(complianceAudits, {
    fields: [complianceEvidence.auditId],
    references: [complianceAudits.id],
  }),
  document: one(documents, { fields: [complianceEvidence.documentId], references: [documents.id] }),
  collector: one(users, { fields: [complianceEvidence.collectedBy], references: [users.id] }),
}));

export const violationsRelations = relations(violations, ({ one }) => ({
  tenant: one(tenants, { fields: [violations.tenantId], references: [tenants.id] }),
  residentProfile: one(residentProfiles, {
    fields: [violations.residentProfileId],
    references: [residentProfiles.id],
  }),
  unit: one(units, { fields: [violations.unitId], references: [units.id] }),
  reporter: one(users, { fields: [violations.reportedBy], references: [users.id] }),
}));

// ---------- marketplace domain ----------

// export const marketplaceListingsRelations = relations(marketplaceListings, ({ one, many }) => ({
// tenant: one(tenants, { fields: [marketplaceListings.tenantId], references: [tenants.id] }),
// poster: one(users, { fields: [marketplaceListings.postedBy], references: [users.id] }),
// bids: many(bids),
// orders: many(orders),
// }));

// export const bidsRelations = relations(bids, ({ one }) => ({
// tenant: one(tenants, { fields: [bids.tenantId], references: [tenants.id] }),
// listing: one(marketplaceListings, {
// fields: [bids.listingId],
// references: [marketplaceListings.id],
//  }),
// vendor: one(vendors, { fields: [bids.vendorId], references: [vendors.id] }),
// }));

// export const ordersRelations = relations(orders, ({ one }) => ({
// tenant: one(tenants, { fields: [orders.tenantId], references: [tenants.id] }),
// listing: one(marketplaceListings, {
// fields: [orders.listingId],
// references: [marketplaceListings.id],
// }),
// bid: one(bids, { fields: [orders.bidId], references: [bids.id] }),
// vendor: one(vendors, { fields: [orders.vendorId], references: [vendors.id] }),
// }));
