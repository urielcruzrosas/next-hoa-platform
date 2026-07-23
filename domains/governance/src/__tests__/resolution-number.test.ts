import { describe, it, expect } from 'vitest';
import { generateResolutionNumber } from '../service';

describe('generateResolutionNumber', () => {
  it('formats as RES-YYYYMM-SUFFIX', () => {
    const date = new Date(Date.UTC(2026, 5, 15)); // June 2026
    expect(generateResolutionNumber(date, 'cd34')).toBe('RES-202606-CD34');
  });

  it('pads single-digit months', () => {
    const date = new Date(Date.UTC(2026, 0, 3)); // January 2026
    expect(generateResolutionNumber(date, 'ab12')).toBe('RES-202601-AB12');
  });
});
