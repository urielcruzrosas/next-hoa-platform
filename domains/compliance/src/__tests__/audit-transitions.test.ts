import { describe, it, expect } from 'vitest';
import { assertAuditStatusTransition } from '../service';

describe('assertAuditStatusTransition', () => {
  it('allows the happy path scheduled -> in_progress -> completed', () => {
    expect(() => assertAuditStatusTransition('scheduled', 'in_progress')).not.toThrow();
    expect(() => assertAuditStatusTransition('in_progress', 'completed')).not.toThrow();
  });

  it('allows failing from scheduled or in_progress', () => {
    expect(() => assertAuditStatusTransition('scheduled', 'failed')).not.toThrow();
    expect(() => assertAuditStatusTransition('in_progress', 'failed')).not.toThrow();
  });

  it('rejects leaving a terminal status', () => {
    expect(() => assertAuditStatusTransition('completed', 'in_progress')).toThrow(
      /Cannot transition compliance audit/,
    );
    expect(() => assertAuditStatusTransition('failed', 'scheduled')).toThrow();
  });

  it('rejects skipping straight from scheduled to completed', () => {
    expect(() => assertAuditStatusTransition('scheduled', 'completed')).toThrow();
  });
});
