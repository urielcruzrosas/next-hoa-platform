import { describe, it, expect } from 'vitest';
import { createVendorSchema, createMaintenanceRequestSchema, createWorkOrderSchema } from '../types';

describe('createVendorSchema', () => {
  it('applies default serviceType', () => {
    const parsed = createVendorSchema.parse({ name: 'Acme Plumbing' });
    expect(parsed.serviceType).toBe('other');
  });

  it('rejects an invalid email', () => {
    expect(() =>
      createVendorSchema.parse({ name: 'Acme', contactEmail: 'not-an-email' }),
    ).toThrow();
  });
});

describe('createMaintenanceRequestSchema', () => {
  it('applies default category and priority', () => {
    const parsed = createMaintenanceRequestSchema.parse({ title: 'Leaky faucet' });
    expect(parsed.category).toBe('other');
    expect(parsed.priority).toBe('medium');
  });

  it('rejects an empty title', () => {
    expect(() => createMaintenanceRequestSchema.parse({ title: '' })).toThrow();
  });
});

describe('createWorkOrderSchema', () => {
  it('accepts an empty payload (all fields optional)', () => {
    expect(() => createWorkOrderSchema.parse({})).not.toThrow();
  });

  it('rejects a negative cost estimate', () => {
    expect(() => createWorkOrderSchema.parse({ costEstimateCents: -100 })).toThrow();
  });
});
