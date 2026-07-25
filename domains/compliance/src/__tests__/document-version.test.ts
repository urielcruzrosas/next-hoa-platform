import { describe, it, expect } from 'vitest';
import { computeNextVersionNumber } from '../service';

describe('computeNextVersionNumber', () => {
  it('returns 1 for a document with no versions yet', () => {
    expect(computeNextVersionNumber([])).toBe(1);
  });

  it('returns max + 1 for an existing history', () => {
    expect(
      computeNextVersionNumber([{ versionNumber: 1 }, { versionNumber: 2 }, { versionNumber: 3 }]),
    ).toBe(4);
  });

  it('is not fooled by out-of-order input', () => {
    expect(
      computeNextVersionNumber([{ versionNumber: 3 }, { versionNumber: 1 }, { versionNumber: 2 }]),
    ).toBe(4);
  });
});
