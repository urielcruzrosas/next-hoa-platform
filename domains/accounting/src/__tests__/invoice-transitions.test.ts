import { describe, it, expect } from 'vitest';
import { assertInvoiceStatusTransition } from '../service';

describe('assertInvoiceStatusTransition', () => {
  it('allows the happy path draft -> issued -> paid', () => {
    expect(() => assertInvoiceStatusTransition('draft', 'issued')).not.toThrow();
    expect(() => assertInvoiceStatusTransition('issued', 'paid')).not.toThrow();
  });

  it('allows issued -> overdue -> paid', () => {
    expect(() => assertInvoiceStatusTransition('issued', 'overdue')).not.toThrow();
    expect(() => assertInvoiceStatusTransition('overdue', 'paid')).not.toThrow();
  });

  it('allows voiding from draft or issued', () => {
    expect(() => assertInvoiceStatusTransition('draft', 'void')).not.toThrow();
    expect(() => assertInvoiceStatusTransition('issued', 'void')).not.toThrow();
  });

  it('rejects leaving a terminal status (paid, void)', () => {
    expect(() => assertInvoiceStatusTransition('paid', 'issued')).toThrow(
      /Cannot transition invoice/,
    );
    expect(() => assertInvoiceStatusTransition('void', 'draft')).toThrow();
  });

  it('rejects skipping straight from draft to paid', () => {
    expect(() => assertInvoiceStatusTransition('draft', 'paid')).toThrow();
  });
});
