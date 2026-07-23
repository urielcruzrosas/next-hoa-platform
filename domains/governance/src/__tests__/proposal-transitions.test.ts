import { describe, it, expect } from 'vitest';
import { assertProposalTransition, assertVoteAllowed } from '../service';

describe('assertProposalTransition', () => {
  it('allows draft -> open_for_voting -> approved', () => {
    expect(() => assertProposalTransition('draft', 'open_for_voting')).not.toThrow();
    expect(() => assertProposalTransition('open_for_voting', 'approved')).not.toThrow();
  });

  it('allows withdrawing from draft or open_for_voting', () => {
    expect(() => assertProposalTransition('draft', 'withdrawn')).not.toThrow();
    expect(() => assertProposalTransition('open_for_voting', 'withdrawn')).not.toThrow();
  });

  it('rejects leaving a terminal status', () => {
    expect(() => assertProposalTransition('approved', 'open_for_voting')).toThrow(
      /Cannot transition proposal/,
    );
    expect(() => assertProposalTransition('rejected', 'draft')).toThrow();
  });

  it('rejects skipping straight from draft to approved', () => {
    expect(() => assertProposalTransition('draft', 'approved')).toThrow();
  });
});

describe('assertVoteAllowed', () => {
  it('allows voting only while open_for_voting', () => {
    expect(() => assertVoteAllowed('open_for_voting')).not.toThrow();
  });

  it('rejects voting on a draft, approved, rejected, or withdrawn proposal', () => {
    for (const status of ['draft', 'approved', 'rejected', 'withdrawn']) {
      expect(() => assertVoteAllowed(status)).toThrow(/Cannot cast a vote/);
    }
  });
});
