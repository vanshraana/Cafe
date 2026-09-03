import { IPaymentProvider } from './types';
import { MockPaymentProvider } from './mockProvider';
import { RazorpayPaymentProvider } from './razorpayProvider';

export class PaymentService {
  private static providerInstance: IPaymentProvider | null = null;

  public static getProvider(): IPaymentProvider {
    if (this.providerInstance) {
      return this.providerInstance;
    }

    const hasRazorpayKeys =
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

    if (hasRazorpayKeys) {
      this.providerInstance = new RazorpayPaymentProvider();
    } else {
      // Default to safe development test payment provider
      this.providerInstance = new MockPaymentProvider();
    }

    return this.providerInstance;
  }
}
