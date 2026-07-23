import { describe, it, expect } from 'vitest';
import { tallyVotes, determineProposalOutcome } from '../service';

describe('tallyVotes', () => {
  it('counts each choice correctly', () => {
    const tally = tallyVotes([
      { choice: 'for' },
      { choice: 'for' },
      { choice: 'against' },
      { choice: 'abstain' },
    ]);
    expect(tally).toEqual({ for: 2, against: 1, abstain: 1, total: 4 });
  });

  it('handles an empty vote list', () => {
    expect(tallyVotes([])).toEqual({ for: 0, against: 0, abstain: 0, total: 0 });
  });
});

describe('determineProposalOutcome', () => {
  it('approves when for > against', () => {
    expect(determineProposalOutcome({ for: 5, against: 2, abstain: 1, total: 8 })).toBe('approved');
  });

  it('rejects when against >= for (fail-closed on ties)', () => {
    expect(determineProposalOutcome({ for: 3, against: 3, abstain: 0, total: 6 })).toBe('rejected');
    expect(determineProposalOutcome({ for: 1, against: 4, abstain: 0, total: 5 })).toBe('rejected');
  });

  it('rejects a proposal with zero votes', () => {
    expect(determineProposalOutcome({ for: 0, against: 0, abstain: 0, total: 0 })).toBe('rejected');
  });
});
