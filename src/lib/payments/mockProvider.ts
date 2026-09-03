import { IPaymentProvider, CreatePaymentInput, CreatePaymentResult, VerifyPaymentInput, VerifyPaymentResult } from './types';

export class MockPaymentProvider implements IPaymentProvider {
  async createPaymentOrder(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const mockOrderId = `mock_pay_ord_${Date.now()}`;
    return {
      success: true,
      provider: 'MOCK',
      providerOrderId: mockOrderId,
      amount: input.amount,
      currency: input.currency || 'INR',
      paymentGatewayConfig: {
        mockMode: true,
        message: 'Development Mock Payment Gateway',
      },
    };
  }

  async verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    if (input.paymentId === 'FAIL') {
      return {
        success: false,
        paymentStatus: 'FAILED',
        transactionRef: `mock_tx_${Date.now()}`,
        error: 'Simulated payment failure',
      };
    }

    return {
      success: true,
      paymentStatus: 'PAID',
      transactionRef: input.paymentId || `mock_tx_${Date.now()}`,
    };
  }

  async handleWebhook(rawBody: string, signature: string) {
    return { success: true };
  }
}
