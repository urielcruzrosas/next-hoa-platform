import { z } from 'zod';

// ---------- Assessments ----------

export const assessmentFrequencySchema = z.enum(['monthly', 'quarterly', 'annual', 'one_time']);
export const assessmentStatusSchema = z.enum(['active', 'inactive']);

export const assessmentSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().nullable(),
  amountCents: z.number().int().positive(),
  frequency: assessmentFrequencySchema,
  periodStart: z.coerce.date().nullable(),
  periodEnd: z.coerce.date().nullable(),
  status: assessmentStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Assessment = z.infer<typeof assessmentSchema>;

export const createAssessmentSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  amountCents: z.number().int().positive(),
  frequency: assessmentFrequencySchema.default('monthly'),
  periodStart: z.coerce.date().optional(),
  periodEnd: z.coerce.date().optional(),
});
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;

// ---------- Invoices ----------

export const invoiceStatusSchema = z.enum(['draft', 'issued', 'paid', 'overdue', 'void']);

export const invoiceSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  unitId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  assessmentId: z.string().uuid().nullable(),
  maintenanceRequestId: z.string().uuid().nullable(),
  invoiceNumber: z.string(),
  amountCents: z.number().int().positive(),
  dueDate: z.coerce.date(),
  issuedDate: z.coerce.date().nullable(),
  status: invoiceStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Invoice = z.infer<typeof invoiceSchema>;

export const createInvoiceSchema = z.object({
  unitId: z.string().uuid(),
  userId: z.string().uuid().optional(),
  assessmentId: z.string().uuid().optional(),
  maintenanceRequestId: z.string().uuid().optional(),
  amountCents: z.number().int().positive(),
  dueDate: z.coerce.date(),
});
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

export const updateInvoiceStatusSchema = z.object({ status: invoiceStatusSchema });
export type UpdateInvoiceStatusInput = z.infer<typeof updateInvoiceStatusSchema>;

// ---------- Payments ----------

export const paymentMethodSchema = z.enum(['cash', 'check', 'bank_transfer', 'card', 'other']);
export const paymentStatusSchema = z.enum(['pending', 'completed', 'failed', 'refunded']);

export const paymentSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  invoiceId: z.string().uuid(),
  amountCents: z.number().int().positive(),
  method: paymentMethodSchema,
  referenceNumber: z.string().nullable(),
  status: paymentStatusSchema,
  paidAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Payment = z.infer<typeof paymentSchema>;

export const createPaymentSchema = z.object({
  amountCents: z.number().int().positive(),
  method: paymentMethodSchema.default('other'),
  referenceNumber: z.string().max(100).optional(),
});
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

// ---------- Budgets ----------

export const budgetStatusSchema = z.enum(['draft', 'active', 'closed']);

export const budgetSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string().min(1).max(200),
  fiscalYear: z.number().int().min(2000).max(2100),
  totalAmountCents: z.number().int().nonnegative(),
  status: budgetStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Budget = z.infer<typeof budgetSchema>;

export const createBudgetSchema = z.object({
  name: z.string().min(1).max(200),
  fiscalYear: z.number().int().min(2000).max(2100),
});
export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;

export const budgetLineSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  budgetId: z.string().uuid(),
  category: z.string(),
  allocatedAmountCents: z.number().int().nonnegative(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type BudgetLine = z.infer<typeof budgetLineSchema>;

export const createBudgetLineSchema = z.object({
  category: z.string().min(1).max(100),
  allocatedAmountCents: z.number().int().nonnegative(),
  notes: z.string().max(2000).optional(),
});
export type CreateBudgetLineInput = z.infer<typeof createBudgetLineSchema>;

// ---------- Ledger ----------

export const ledgerEntryTypeSchema = z.enum(['debit', 'credit']);

export const ledgerEntrySchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  entryType: ledgerEntryTypeSchema,
  amountCents: z.number().int().positive(),
  description: z.string().nullable(),
  invoiceId: z.string().uuid().nullable(),
  paymentId: z.string().uuid().nullable(),
  budgetLineId: z.string().uuid().nullable(),
  postedAt: z.coerce.date(),
});
export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;
