import { describe, it, expect } from 'vitest';
import { createUnitSchema, createResidentProfileSchema, createVehicleSchema } from '../types';

describe('createUnitSchema', () => {
  it('applies defaults for ownershipType and status', () => {
    const parsed = createUnitSchema.parse({ unitNumber: 'A-101' });
    expect(parsed.ownershipType).toBe('owned');
    expect(parsed.status).toBe('active');
  });

  it('rejects an empty unitNumber', () => {
    expect(() => createUnitSchema.parse({ unitNumber: '' })).toThrow();
  });
});

describe('createResidentProfileSchema', () => {
  const userId = '11111111-1111-1111-1111-111111111111';
  const unitId = '22222222-2222-2222-2222-222222222222';

  it('accepts a valid payload without dates', () => {
    expect(() => createResidentProfileSchema.parse({ userId, unitId })).not.toThrow();
  });

  it('rejects moveOutDate before moveInDate', () => {
    expect(() =>
      createResidentProfileSchema.parse({
        userId,
        unitId,
        moveInDate: '2026-06-01',
        moveOutDate: '2026-01-01',
      }),
    ).toThrow();
  });
});

describe('createVehicleSchema', () => {
  it('requires make, model and licensePlate', () => {
    expect(() => createVehicleSchema.parse({ make: 'Toyota', model: 'Corolla' })).toThrow();
    expect(() =>
      createVehicleSchema.parse({ make: 'Toyota', model: 'Corolla', licensePlate: 'ABC123' }),
    ).not.toThrow();
  });
});
