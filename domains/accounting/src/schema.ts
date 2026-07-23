/**
 * Accounting domain tables live in @hoa/db (packages/db/src/schema/
 * assessments.ts, invoices.ts, payments.ts, budgets.ts, budget-lines.ts,
 * ledger-entries.ts) so migrations stay centralized — see
 * domains/shared/README.md. Re-exported here under the domain's namespace.
 */
export {
  assessments,
  assessmentFrequencyEnum,
  assessmentStatusEnum,
  invoices,
  invoiceStatusEnum,
  payments,
  paymentMethodEnum,
  paymentStatusEnum,
  budgets,
  budgetStatusEnum,
  budgetLines,
  ledgerEntries,
  ledgerEntryTypeEnum,
} from '@hoa/db';
