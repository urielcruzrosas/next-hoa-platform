import { describe, it, expect } from 'vitest';
import { assertPaymentAmountValid } from '../service';

describe('assertPaymentAmountValid', () => {
  it('allows a payment equal to the remaining balance', () => {
    expect(() => assertPaymentAmountValid(10_000, 10_000)).not.toThrow();
  });

  it('allows a partial payment', () => {
    expect(() => assertPaymentAmountValid(10_000, 4_000)).not.toThrow();
  });

  it('rejects a zero or negative payment', () => {
    expect(() => assertPaymentAmountValid(10_000, 0)).toThrow('greater than zero');
    expect(() => assertPaymentAmountValid(10_000, -500)).toThrow('greater than zero');
  });

  it('rejects a payment exceeding the remaining balance', () => {
    expect(() => assertPaymentAmountValid(10_000, 10_001)).toThrow('exceeds remaining balance');
  });
});
