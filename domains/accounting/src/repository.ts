import {
  getDb,
  withTenantScope,
  assessments,
  invoices,
  payments,
  budgets,
  budgetLines,
  ledgerEntries,
} from '@hoa/db';
import { and, eq, isNull, sql } from 'drizzle-orm';
import type {
  CreateAssessmentInput,
  CreateInvoiceInput,
  CreatePaymentInput,
  CreateBudgetInput,
  CreateBudgetLineInput,
} from './types';

// ---------- Assessments ----------

export async function listAssessments(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(assessments).where(isNull(assessments.deletedAt)),
  );
}

export async function createAssessment(
  tenantId: string,
  input: CreateAssessmentInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(assessments)
      .values({
        tenantId,
        ...input,
        periodStart: input.periodStart ? input.periodStart.toISOString().slice(0, 10) : null,
        periodEnd: input.periodEnd ? input.periodEnd.toISOString().slice(0, 10) : null,
        createdBy,
      })
      .returning(),
  );
  return row;
}

// ---------- Invoices ----------

export async function listInvoices(tenantId: string, filters?: { unitId?: string; status?: string }) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) => {
    const conditions = [isNull(invoices.deletedAt)];
    if (filters?.unitId) conditions.push(eq(invoices.unitId, filters.unitId));
    if (filters?.status) {
      conditions.push(eq(invoices.status, filters.status as (typeof invoices.status.enumValues)[number]));
    }
    return tx.select().from(invoices).where(and(...conditions));
  });
}

export async function findInvoiceById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(invoices).where(and(eq(invoices.id, id), isNull(invoices.deletedAt))),
  );
  return row ?? null;
}

export async function createInvoice(
  tenantId: string,
  input: CreateInvoiceInput,
  invoiceNumber: string,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(invoices)
      .values({
        tenantId,
        unitId: input.unitId,
        userId: input.userId,
        assessmentId: input.assessmentId,
        maintenanceRequestId: input.maintenanceRequestId,
        amountCents: input.amountCents,
        dueDate: input.dueDate.toISOString().slice(0, 10),
        invoiceNumber,
        createdBy,
      })
      .returning(),
  );
  return row;
}

export async function updateInvoiceStatus(
  tenantId: string,
  id: string,
  status: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(invoices)
      .set({
        status: status as (typeof invoices.status.enumValues)[number],
        issuedDate: status === 'issued' ? new Date().toISOString().slice(0, 10) : undefined,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(invoices.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Payments ----------

export async function listPaymentsForInvoice(tenantId: string, invoiceId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(payments)
      .where(and(eq(payments.invoiceId, invoiceId), isNull(payments.deletedAt))),
  );
}

/** Sum of `completed` payments already posted against an invoice, in cents. */
export async function sumCompletedPayments(tenantId: string, invoiceId: string): Promise<number> {
  const db = getDb();
  const rows = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select({ total: sql<string>`coalesce(sum(${payments.amountCents}), 0)` })
      .from(payments)
      .where(
        and(
          eq(payments.invoiceId, invoiceId),
          eq(payments.status, 'completed'),
          isNull(payments.deletedAt),
        ),
      ),
  );
  return Number(rows[0]?.total ?? 0);
}

export async function createPayment(
  tenantId: string,
  invoiceId: string,
  input: CreatePaymentInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(payments)
      .values({
        tenantId,
        invoiceId,
        amountCents: input.amountCents,
        method: input.method,
        referenceNumber: input.referenceNumber,
        status: 'completed',
        paidAt: new Date(),
        createdBy,
      })
      .returning(),
  );
  return row;
}

// ---------- Budgets ----------

export async function listBudgets(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(budgets).where(isNull(budgets.deletedAt)),
  );
}

export async function createBudget(tenantId: string, input: CreateBudgetInput, createdBy: string | null) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(budgets).values({ tenantId, ...input, createdBy }).returning(),
  );
  return row;
}

export async function findBudgetById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(budgets).where(and(eq(budgets.id, id), isNull(budgets.deletedAt))),
  );
  return row ?? null;
}

export async function listBudgetLines(tenantId: string, budgetId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(budgetLines)
      .where(and(eq(budgetLines.budgetId, budgetId), isNull(budgetLines.deletedAt))),
  );
}

/** Inserts the line and increments the parent budget's totalAmountCents, in one transaction. */
export async function createBudgetLine(
  tenantId: string,
  budgetId: string,
  input: CreateBudgetLineInput,
  createdBy: string | null,
) {
  const db = getDb();
  return withTenantScope(db, tenantId, async (tx) => {
    const [line] = await tx
      .insert(budgetLines)
      .values({ tenantId, budgetId, ...input, createdBy })
      .returning();

    await tx
      .update(budgets)
      .set({
        totalAmountCents: sql`${budgets.totalAmountCents} + ${input.allocatedAmountCents}`,
        updatedAt: new Date(),
        updatedBy: createdBy,
      })
      .where(eq(budgets.id, budgetId));

    return line;
  });
}

// ---------- Ledger ----------

export async function listLedgerEntries(tenantId: string, filters?: { invoiceId?: string }) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) => {
    const conditions = [];
    if (filters?.invoiceId) conditions.push(eq(ledgerEntries.invoiceId, filters.invoiceId));
    return conditions.length
      ? tx.select().from(ledgerEntries).where(and(...conditions))
      : tx.select().from(ledgerEntries);
  });
}

export async function createLedgerEntry(
  tenantId: string,
  entry: {
    entryType: 'debit' | 'credit';
    amountCents: number;
    description?: string;
    invoiceId?: string;
    paymentId?: string;
    budgetLineId?: string;
  },
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(ledgerEntries)
      .values({ tenantId, ...entry, createdBy })
      .returning(),
  );
  return row;
}
