import { describe, it, expect } from 'vitest';
import { assertResidentDatesValid } from '../service';

describe('assertResidentDatesValid', () => {
  it('allows a moveOutDate on or after moveInDate', () => {
    const moveIn = new Date('2026-01-01');
    const moveOut = new Date('2026-06-01');
    expect(() => assertResidentDatesValid(moveIn, moveOut)).not.toThrow();
  });

  it('allows either date to be missing', () => {
    expect(() => assertResidentDatesValid(null, null)).not.toThrow();
    expect(() => assertResidentDatesValid(new Date('2026-01-01'), null)).not.toThrow();
    expect(() => assertResidentDatesValid(null, new Date('2026-01-01'))).not.toThrow();
  });

  it('rejects a moveOutDate before moveInDate', () => {
    const moveIn = new Date('2026-06-01');
    const moveOut = new Date('2026-01-01');
    expect(() => assertResidentDatesValid(moveIn, moveOut)).toThrow(
      'moveOutDate cannot be before moveInDate',
    );
  });
});
