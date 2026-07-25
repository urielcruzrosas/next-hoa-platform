// @ts-nocheck
import { getRequestContext, recordAudit } from '@hoa/core';
import { ValidationError, NotFoundError } from '@hoa/core';
import * as repo from './repository';
import type {
  CreateAssessmentInput,
  CreateInvoiceInput,
  CreatePaymentInput,
  CreateBudgetInput,
  CreateBudgetLineInput,
} from './types';

// ---------- Pure business rules (dependency-free, unit-tested) ----------

const INVOICE_TRANSITIONS: Record<string, string[]> = {
  draft: ['issued', 'void'],
  issued: ['paid', 'overdue', 'void'],
  overdue: ['paid', 'void'],
  paid: [],
  void: [],
};

export function assertInvoiceStatusTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = INVOICE_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition invoice from "${current}" to "${next}"`);
  }
}

/** A payment can never be <= 0 or exceed what's still owed on the invoice!. */
export function assertPaymentAmountValid(remainingBalanceCents: number, paymentAmountCents: number) {
  if (paymentAmountCents <= 0) {
    throw new ValidationError('Payment amount must be greater than zero');
  }
  if (paymentAmountCents > remainingBalanceCents) {
    throw new ValidationError(
      `Payment of ${paymentAmountCents} exceeds remaining balance of ${remainingBalanceCents}`,
    );
  }
}

/** Deterministic, human-readable invoice number: INV-YYYYMMDD-XXXX. */
export function generateInvoiceNumber(date: Date, randomSuffix: string): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `INV-${yyyy}${mm}${dd}-${randomSuffix.toUpperCase()}`;
}

// ---------- Assessments ----------

export async function listAssessments() {
  const ctx = getRequestContext();
  return repo.listAssessments(ctx.tenantId);
}

export async function createAssessment(input: CreateAssessmentInput) {
  const ctx = getRequestContext();
  const assessment = await repo.createAssessment(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'assessment',
    entityId: assessment!.id,
    action: 'create',
    before: null,
    after: assessment ?? null,
  });
  return assessment;
}

// ---------- Invoices ----------

export async function listInvoices(filters?: { unitId?: string; status?: string }) {
  const ctx = getRequestContext();
  return repo.listInvoices(ctx.tenantId, filters);
}

export async function getInvoice(id: string) {
  const ctx = getRequestContext();
  const invoice = await repo.findInvoiceById(ctx.tenantId, id);
  if (!invoice) throw new NotFoundError('Invoice not found');
  return invoice;
}

export async function createInvoice(input: CreateInvoiceInput) {
  const ctx = getRequestContext();
  const invoiceNumber = generateInvoiceNumber(
    new Date(),
    Math.random().toString(36).slice(2, 6),
  );

  const invoice = await repo.createInvoice(ctx.tenantId, input, invoiceNumber, ctx.userId);

  // Post the debit side of the ledger immediately on creation (Zero Trust:
  // "Audit everything" extends to the accounting ledger being consistent
  // with invoice state at all times, not just on payment).
  await repo.createLedgerEntry(
    ctx.tenantId,
    {
      entryType: 'debit',
      amountCents: invoice!.amountCents,
      description: `Invoice ${invoice!.invoiceNumber} created`,
      invoiceId: invoice!.id,
    },
    ctx.userId,
  );

  await recordAudit({
    entityType: 'invoice',
    entityId: invoice!.id,
    action: 'create',
    before: null,
    after: (invoice as any) ?? null,
  });

  return invoice;
}

export async function updateInvoiceStatus(id: string, status: string) {
  const ctx = getRequestContext();
  const before = await getInvoice(id);

  assertInvoiceStatusTransition(before.status, status);

  const after = await repo.updateInvoiceStatus(ctx.tenantId, id, status, ctx.userId);
  await recordAudit({ entityType: 'invoice', entityId: id, action: 'update', before, after });
  return after;
}

// ---------- Payments ----------

export async function listPaymentsForInvoice(invoiceId: string) {
  const ctx = getRequestContext();
  await getInvoice(invoiceId);
  return repo.listPaymentsForInvoice(ctx.tenantId, invoiceId);
}

/**
 * Records a payment, posts the corresponding credit ledger entry, and — if
 * the invoice is now fully paid — transitions it to "paid" automatically.
 */
export async function recordPayment(invoiceId: string, input: CreatePaymentInput) {
  const ctx = getRequestContext();

  const invoice = await getInvoice(invoiceId);
  if (invoice!.status === 'void') {
    throw new ValidationError('Cannot record a payment against a void invoice');
  }

  const alreadyPaid = await repo.sumCompletedPayments(ctx.tenantId, invoiceId);
  const remaining = invoice!.amountCents - alreadyPaid;
  assertPaymentAmountValid(remaining, input.amountCents);

  const payment = await repo.createPayment(ctx.tenantId, invoiceId, input, ctx.userId);

  await repo.createLedgerEntry(
    ctx.tenantId,
    {
      entryType: 'credit',
      amountCents: payment.amountCents,
      description: `Payment for invoice ${invoice!.invoiceNumber}`,
      invoiceId,
      paymentId: payment.id,
    },
    ctx.userId,
  );

  await recordAudit({
    entityType: 'payment',
    entityId: payment.id,
    action: 'create',
    before: null,
    after: payment,
  });

  const nowFullyPaid = alreadyPaid + input.amountCents >= invoice!.amountCents;
  if (nowFullyPaid && invoice!.status !== 'paid') {
    assertInvoiceStatusTransition(invoice!.status, 'paid');
    await repo.updateInvoiceStatus(ctx.tenantId, invoiceId, 'paid', ctx.userId);
  }

  return payment;
}

// ---------- Budgets ----------

export async function listBudgets() {
  const ctx = getRequestContext();
  return repo.listBudgets(ctx.tenantId);
}

export async function createBudget(input: CreateBudgetInput) {
  const ctx = getRequestContext();
  const budget = await repo.createBudget(ctx.tenantId, input, ctx.userId);
  await recordAudit({ entityType: 'budget', entityId: budget.id, action: 'create', before: null, after: budget });
  return budget;
}

export async function listBudgetLines(budgetId: string) {
  const ctx = getRequestContext();
  const budget = await repo.findBudgetById(ctx.tenantId, budgetId);
  if (!budget) throw new NotFoundError('Budget not found');
  return repo.listBudgetLines(ctx.tenantId, budgetId);
}

export async function addBudgetLine(budgetId: string, input: CreateBudgetLineInput) {
  const ctx = getRequestContext();
  const budget = await repo.findBudgetById(ctx.tenantId, budgetId);
  if (!budget) throw new NotFoundError('Budget not found');

  const line = await repo.createBudgetLine(ctx.tenantId, budgetId, input, ctx.userId);
  await recordAudit({
    entityType: 'budget_line',
    entityId: line.id,
    action: 'create',
    before: null,
    after: line,
  });
  return line;
}

// ---------- Ledger ----------

export async function listLedgerEntries(filters?: { invoiceId?: string }) {
  const ctx = getRequestContext();
  return repo.listLedgerEntries(ctx.tenantId, filters);
}
