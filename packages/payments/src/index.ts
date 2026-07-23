/**
 * Stub package for Stripe/PayPal integration (per prompt: "stub for now").
 * Real implementation lands with the `accounting` domain payment flows.
 */
export interface PaymentProvider {
  createCheckoutSession(params: { amountCents: number; currency: string; tenantId: string }): Promise<{ url: string }>;
}

export class UnimplementedPaymentProvider implements PaymentProvider {
  async createCheckoutSession(): Promise<{ url: string }> {
    throw new Error('Payments are not implemented yet (Fase 0 stub). See @hoa/payments.');
  }
}

export const paymentProvider: PaymentProvider = new UnimplementedPaymentProvider();
