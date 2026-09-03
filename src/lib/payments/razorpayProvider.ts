import { IPaymentProvider, CreatePaymentInput, CreatePaymentResult, VerifyPaymentInput, VerifyPaymentResult } from './types';
import crypto from 'crypto';

export class RazorpayPaymentProvider implements IPaymentProvider {
  private keyId: string;
  private keySecret: string;

  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID || '';
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  }

  async createPaymentOrder(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    if (!this.keyId || !this.keySecret) {
      throw new Error('Razorpay API credentials not configured in environment.');
    }

    try {
      const amountInPaise = Math.round(input.amount * 100);

      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64')}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: input.currency || 'INR',
          receipt: `rcpt_${input.orderNumber}`,
          notes: {
            orderId: input.orderId,
            orderNumber: input.orderNumber,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          provider: 'RAZORPAY',
          providerOrderId: '',
          amount: input.amount,
          currency: input.currency || 'INR',
          error: data.error?.description || 'Failed to create Razorpay order',
        };
      }

      return {
        success: true,
        provider: 'RAZORPAY',
        providerOrderId: data.id,
        amount: input.amount,
        currency: input.currency || 'INR',
        paymentGatewayConfig: {
          key: this.keyId,
          orderId: data.id,
          amount: data.amount,
          currency: data.currency,
          name: 'Brew & Bean',
        },
      };
    } catch (err: unknown) {
      console.error('Razorpay order error:', err);
      return {
        success: false,
        provider: 'RAZORPAY',
        providerOrderId: '',
        amount: input.amount,
        currency: input.currency || 'INR',
        error: 'Razorpay network error',
      };
    }
  }

  async verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    if (!this.keySecret) {
      return {
        success: false,
        paymentStatus: 'FAILED',
        transactionRef: '',
        error: 'Missing Razorpay secret',
      };
    }

    try {
      const body = `${input.providerOrderId}|${input.paymentId}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(body)
        .digest('hex');

      if (expectedSignature === input.signature) {
        return {
          success: true,
          paymentStatus: 'PAID',
          transactionRef: input.paymentId,
        };
      } else {
        return {
          success: false,
          paymentStatus: 'FAILED',
          transactionRef: input.paymentId,
          error: 'Invalid Razorpay HMAC signature',
        };
      }
    } catch (err) {
      console.error('Razorpay verification error:', err);
      return {
        success: false,
        paymentStatus: 'FAILED',
        transactionRef: input.paymentId,
        error: 'Verification exception',
      };
    }
  }

  async handleWebhook(rawBody: string, signature: string) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || this.keySecret;
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return { success: false };
    }

    const event = JSON.parse(rawBody);
    if (event.event === 'payment.captured') {
      const notes = event.payload.payment.entity.notes;
      return {
        success: true,
        orderId: notes?.orderId,
        status: 'PAID' as const,
      };
    }

    return { success: true };
  }
}
