'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { PaymentMethod } from '@/types/database';
import { ArrowLeft, User, Phone, CreditCard, Banknote, ShieldCheck, CheckCircle2, Loader2, FileText } from 'lucide-react';

interface CheckoutPageClientProps {
  tableToken: string;
}

export default function CheckoutPageClient({ tableToken }: CheckoutPageClientProps) {
  const router = useRouter();
  const {
    cart,
    tableNumber,
    cafeName,
    taxRate,
    currencySymbol,
    subtotal,
    taxAmount,
    totalAmount,
    totalItemCount,
    clearCart,
    setLastOrderToken,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0A0A] text-[#EAE6E1] flex flex-col justify-between">
        <header className="bg-[#0B0A0A] border-b border-[#23201D] px-4 py-3.5 sticky top-0 z-30">
          <div className="max-w-xl mx-auto flex items-center justify-between">
            <Link
              href={`/menu/${tableToken}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D8C3A5] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Menu</span>
            </Link>
          </div>
        </header>

        <main className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
          <h2 className="text-2xl font-black text-white">No Active Cart</h2>
          <p className="text-xs text-[#A89F91]">
            Please add items to your cart before proceeding to checkout.
          </p>
          <div>
            <Link
              href={`/menu/${tableToken}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#D8C3A5] text-[#0B0A0A] text-xs font-black rounded-xl"
            >
              Browse Menu
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tableToken,
          customerName: customerName.trim() || undefined,
          customerPhone: customerPhone.trim() || undefined,
          specialInstructions: specialInstructions.trim() || undefined,
          paymentMethod,
          items: cart.map((ci) => ({
            menuItemId: ci.menu_item.id,
            quantity: ci.quantity,
            specialInstructions: ci.special_instructions,
            options: ci.selected_options.map((o) => ({
              optionId: o.option_id,
              valueId: o.value_id,
            })),
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to place order. Please try again.');
      }

      // Save order access token for persistence & clear cart
      if (data.orderAccessToken) {
        setLastOrderToken(data.orderAccessToken);
      }
      clearCart();
      router.push(`/order/${data.orderAccessToken}`);
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('An error occurred while creating your order.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0A0A] text-[#EAE6E1] pb-32">
      {/* Top Header */}
      <header className="bg-[#0B0A0A] border-b border-[#23201D] px-4 py-3.5 sticky top-0 z-30 shadow-md">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Link
            href={`/menu/${tableToken}/cart`}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D8C3A5] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Edit Cart</span>
          </Link>
          <div className="text-right">
            <h1 className="text-sm font-black text-white">Checkout</h1>
            <p className="text-[10px] font-bold text-[#A89F91]">
              {cafeName} • Table {tableNumber}
            </p>
          </div>
        </div>
      </header>

      {/* Main Form Body */}
      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500 text-red-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleCheckoutSubmit} className="space-y-6">
          {/* Table & Order Banner */}
          <div className="bg-[#161413] p-4 rounded-2xl border border-[#2A2624] shadow-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#000000] p-1 border border-[#D8C3A5]/40 flex items-center justify-center font-bold overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/house-of-oldmates-logo.png" alt="The House of Oldmates" className="w-full h-full object-contain" />
              </div>
              <div>
                <p className="text-xs font-black text-white">
                  Table {tableNumber} • {totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'}
                </p>
                <p className="text-[10px] text-[#A89F91]">
                  No app download or account signup required
                </p>
              </div>
            </div>
            <span className="text-xs font-black text-[#D8C3A5]">
              {currencySymbol}{totalAmount.toFixed(2)}
            </span>
          </div>

          {/* Customer Details Form Section */}
          <div className="bg-[#161413] p-5 rounded-2xl border border-[#2A2624] shadow-md space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#A89F91]">
              Customer Details (Optional)
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#D8C3A5] mb-1.5">
                Your Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A89F91]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F0E0D] border border-[#2A2624] rounded-xl text-xs text-white placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#D8C3A5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#D8C3A5] mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A89F91]">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F0E0D] border border-[#2A2624] rounded-xl text-xs text-white placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#D8C3A5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#D8C3A5] mb-1.5">
                Order Note for Kitchen
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A89F91]">
                  <FileText className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Bring cutlery & napkins"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0F0E0D] border border-[#2A2624] rounded-xl text-xs text-white placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#D8C3A5]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-[#161413] p-5 rounded-2xl border border-[#2A2624] shadow-md space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#A89F91]">
              Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Pay at Counter */}
              <div
                onClick={() => setPaymentMethod('CASH')}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  paymentMethod === 'CASH'
                    ? 'bg-[#23201D] border-[#D8C3A5] text-[#D8C3A5]'
                    : 'bg-[#0F0E0D] border-[#2A2624] text-white hover:bg-[#23201D]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#D8C3A5]/20 text-[#D8C3A5]">
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black">
                      Pay at Counter
                    </p>
                    <p className="text-[10px] text-[#A89F91]">
                      Cash / Counter UPI
                    </p>
                  </div>
                </div>

                {paymentMethod === 'CASH' && (
                  <CheckCircle2 className="w-5 h-5 text-[#D8C3A5]" />
                )}
              </div>

              {/* Online Payment */}
              <div
                onClick={() => setPaymentMethod('ONLINE')}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  paymentMethod === 'ONLINE'
                    ? 'bg-[#23201D] border-[#D8C3A5] text-[#D8C3A5]'
                    : 'bg-[#0F0E0D] border-[#2A2624] text-white hover:bg-[#23201D]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#D8C3A5]/20 text-[#D8C3A5]">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black">
                      Pay Online
                    </p>
                    <p className="text-[10px] text-[#A89F91]">
                      UPI / Cards / NetBanking
                    </p>
                  </div>
                </div>

                {paymentMethod === 'ONLINE' && (
                  <CheckCircle2 className="w-5 h-5 text-[#D8C3A5]" />
                )}
              </div>
            </div>
          </div>

          {/* Final Order Summary */}
          <div className="bg-[#161413] p-5 rounded-2xl border border-[#2A2624] shadow-md space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#A89F91]">
              Summary ({totalItemCount} Items)
            </h2>

            <div className="divide-y divide-[#23201D] text-xs text-[#A89F91]">
              {cart.map((ci) => (
                <div key={ci.cart_item_id} className="py-2 flex justify-between">
                  <span>
                    {ci.quantity} × <strong className="text-white">{ci.menu_item.name}</strong>
                  </span>
                  <span className="font-bold text-white">
                    {currencySymbol}{ci.total_price.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#23201D] space-y-1.5 text-xs text-[#A89F91]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-white">{currencySymbol}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax ({taxRate}%)</span>
                <span className="font-bold text-white">{currencySymbol}{taxAmount.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-[#23201D] flex justify-between text-base font-black text-white">
                <span>Total Amount</span>
                <span className="text-[#D8C3A5]">{currencySymbol}{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Submit Action Button */}
          <div className="fixed bottom-4 inset-x-4 max-w-xl mx-auto z-40">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#D8C3A5] hover:bg-[#c9b293] text-[#0B0A0A] p-4 rounded-2xl shadow-2xl border border-[#D8C3A5] flex items-center justify-between transition-all disabled:opacity-50 cursor-pointer"
            >
              <span className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-[#0B0A0A]" />
                    <span>Confirm & Place Order</span>
                  </>
                )}
              </span>

              <span className="text-base font-black text-[#0B0A0A]">
                {currencySymbol}{totalAmount.toFixed(2)}
              </span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
