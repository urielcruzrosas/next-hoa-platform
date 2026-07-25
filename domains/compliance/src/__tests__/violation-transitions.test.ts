import { describe, it, expect } from 'vitest';
import { assertViolationStatusTransition } from '../service';

describe('assertViolationStatusTransition', () => {
  it('allows the happy path reported -> under_review -> resolved', () => {
    expect(() => assertViolationStatusTransition('reported', 'under_review')).not.toThrow();
    expect(() => assertViolationStatusTransition('under_review', 'resolved')).not.toThrow();
  });

  it('allows dismissing from reported or under_review', () => {
    expect(() => assertViolationStatusTransition('reported', 'dismissed')).not.toThrow();
    expect(() => assertViolationStatusTransition('under_review', 'dismissed')).not.toThrow();
  });

  it('rejects leaving a terminal status', () => {
    expect(() => assertViolationStatusTransition('resolved', 'under_review')).toThrow(
      /Cannot transition violation/,
    );
    expect(() => assertViolationStatusTransition('dismissed', 'reported')).toThrow();
  });

  it('rejects skipping straight from reported to resolved', () => {
    expect(() => assertViolationStatusTransition('reported', 'resolved')).toThrow();
  });
});
