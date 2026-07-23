import { describe, it, expect } from 'vitest';
import { generateInvoiceNumber } from '../service';

describe('generateInvoiceNumber', () => {
  it('formats as INV-YYYYMMDD-SUFFIX', () => {
    const date = new Date(Date.UTC(2026, 5, 15)); // June 15, 2026
    expect(generateInvoiceNumber(date, 'ab12')).toBe('INV-20260615-AB12');
  });

  it('pads single-digit months and days', () => {
    const date = new Date(Date.UTC(2026, 0, 3)); // January 3, 2026
    expect(generateInvoiceNumber(date, 'zzzz')).toBe('INV-20260103-ZZZZ');
  });
});
