import { PaymentMethod, PaymentStatus } from '@/types/database';

export interface CreatePaymentInput {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface CreatePaymentResult {
  success: boolean;
  provider: 'MOCK' | 'RAZORPAY';
  providerOrderId: string;
  amount: number;
  currency: string;
  paymentGatewayConfig?: Record<string, unknown>;
  error?: string;
}

export interface VerifyPaymentInput {
  provider: 'MOCK' | 'RAZORPAY';
  providerOrderId: string;
  paymentId: string;
  signature?: string;
}

export interface VerifyPaymentResult {
  success: boolean;
  paymentStatus: PaymentStatus;
  transactionRef: string;
  error?: string;
}

export interface IPaymentProvider {
  createPaymentOrder(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult>;
  handleWebhook(rawBody: string, signature: string): Promise<{ success: boolean; orderId?: string; status?: PaymentStatus }>;
}
