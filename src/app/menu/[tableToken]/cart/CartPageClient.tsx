'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import VegBadge from '@/components/customer/VegBadge';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

interface CartPageClientProps {
  tableToken: string;
}

export default function CartPageClient({ tableToken }: CartPageClientProps) {
  const {
    cart,
    tableNumber,
    cafeName,
    taxRate,
    currencySymbol,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    taxAmount,
    totalAmount,
    totalItemCount,
  } = useCart();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0A0A] text-[#EAE6E1] flex flex-col justify-between">
        {/* Header */}
        <header className="bg-[#0B0A0A] border-b border-[#23201D] px-4 py-3.5 sticky top-0 z-30">
          <div className="max-w-xl mx-auto flex items-center justify-between">
            <Link
              href={`/menu/${tableToken}`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D8C3A5] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Menu</span>
            </Link>
            <span className="text-xs font-bold text-[#A89F91]">
              Table {tableNumber || '--'}
            </span>
          </div>
        </header>

        {/* Empty State */}
        <main className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#161413] border border-[#2A2624] flex items-center justify-center text-[#D8C3A5] mx-auto shadow-md">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-white">Your Cart is Empty</h2>
          <p className="text-xs text-[#A89F91] max-w-xs mx-auto">
            Looks like you haven't added any items to your order yet. Browse our menu and pick your favorites!
          </p>
          <div className="pt-4">
            <Link
              href={`/menu/${tableToken}`}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D8C3A5] text-[#0B0A0A] font-black text-xs rounded-2xl shadow-xl hover:bg-[#c9b293] transition-all"
            >
              <span>Browse Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </main>

        <footer className="p-4 text-center text-xs text-[#A89F91]">
          The House of Oldmates • Table {tableNumber || '--'}
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0A0A] text-[#EAE6E1] pb-32">
      {/* Top Navigation */}
      <header className="bg-[#0B0A0A] border-b border-[#23201D] px-4 py-3.5 sticky top-0 z-30 shadow-md">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Link
            href={`/menu/${tableToken}`}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D8C3A5] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Add More Items</span>
          </Link>
          <div className="text-right">
            <h1 className="text-sm font-black text-white">Your Cart</h1>
            <p className="text-[10px] font-bold text-[#A89F91]">
              {cafeName} • Table {tableNumber}
            </p>
          </div>
        </div>
      </header>

      {/* Main Cart Content */}
      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* Table Context Banner */}
        <div className="bg-[#161413] p-4 rounded-2xl border border-[#2A2624] shadow-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#000000] p-1 border border-[#D8C3A5]/40 flex items-center justify-center font-bold overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/house-of-oldmates-logo.png" alt="The House of Oldmates" className="w-full h-full object-contain" />
            </div>
            <div>
              <p className="text-xs font-black text-white">
                Ordering for Table {tableNumber}
              </p>
              <p className="text-[10px] text-[#A89F91]">
                Dine-in service • Delivered straight to your table
              </p>
            </div>
          </div>

          <button
            onClick={clearCart}
            className="text-[11px] font-extrabold text-red-400 hover:underline cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        {/* Cart Item List */}
        <div className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#A89F91] px-1">
            Order Items ({totalItemCount})
          </h2>

          <div className="space-y-3">
            {cart.map((item) => (
              <div
                key={item.cart_item_id}
                className="bg-[#161413] p-4 rounded-2xl border border-[#2A2624] shadow-md space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <VegBadge isVeg={item.menu_item.is_veg} className="mt-1" />
                    <div>
                      <h3 className="text-sm font-black text-white">
                        {item.menu_item.name}
                      </h3>
                      <p className="text-xs font-black text-[#D8C3A5] mt-0.5">
                        {currencySymbol}{item.unit_price.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.cart_item_id)}
                    className="p-1.5 text-[#A89F91] hover:text-red-400 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Selected Options List */}
                {item.selected_options && item.selected_options.length > 0 && (
                  <div className="pl-6 text-xs text-[#A89F91] space-y-0.5 bg-[#0F0E0D] p-2.5 rounded-xl border border-[#23201D]">
                    {item.selected_options.map((opt, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span>
                          {opt.option_name}: <strong className="text-white">{opt.value_name}</strong>
                        </span>
                        {opt.price_modifier > 0 && (
                          <span className="font-bold text-[#D8C3A5]">
                            +{currencySymbol}{opt.price_modifier.toFixed(2)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Special Instructions */}
                {item.special_instructions && (
                  <p className="text-[11px] text-[#A89F91] italic pl-6">
                    Note: "{item.special_instructions}"
                  </p>
                )}

                {/* Quantity Controls & Item Total */}
                <div className="pt-2 border-t border-[#23201D] flex items-center justify-between">
                  <div className="flex items-center gap-3 bg-[#0F0E0D] border border-[#2A2624] rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(item.cart_item_id, -1)}
                      className="w-7 h-7 rounded-lg bg-[#23201D] border border-[#2A2624] flex items-center justify-center text-[#D8C3A5] font-bold hover:bg-[#2E2A28] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-black text-white w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cart_item_id, 1)}
                      className="w-7 h-7 rounded-lg bg-[#23201D] border border-[#2A2624] flex items-center justify-center text-[#D8C3A5] font-bold hover:bg-[#2E2A28] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-sm font-black text-white">
                    {currencySymbol}{item.total_price.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Breakdown */}
        <div className="bg-[#161413] p-5 rounded-2xl border border-[#2A2624] shadow-md space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#A89F91]">
            Bill Details
          </h3>

          <div className="space-y-2 text-xs text-[#A89F91]">
            <div className="flex justify-between">
              <span>Item Subtotal</span>
              <span className="font-bold text-white">
                {currencySymbol}{subtotal.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Taxes & GST ({taxRate}%)</span>
              <span className="font-bold text-white">
                {currencySymbol}{taxAmount.toFixed(2)}
              </span>
            </div>

            <div className="pt-2 border-t border-[#23201D] flex justify-between text-sm font-black text-white">
              <span>To Pay</span>
              <span className="text-[#D8C3A5]">
                {currencySymbol}{totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Checkout CTA Bar */}
      <div className="fixed bottom-4 inset-x-4 max-w-xl mx-auto z-40">
        <Link
          href={`/menu/${tableToken}/checkout`}
          className="w-full bg-[#D8C3A5] text-[#0B0A0A] p-4 rounded-2xl shadow-2xl border border-[#D8C3A5] flex items-center justify-between hover:bg-[#c9b293] transition-all group"
        >
          <div>
            <p className="text-[10px] text-[#2C1A14] uppercase font-black tracking-wider">Total Amount</p>
            <p className="text-base font-black">
              {currencySymbol}{totalAmount.toFixed(2)}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0B0A0A] group-hover:translate-x-1 transition-transform">
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4 text-[#0B0A0A]" />
          </div>
        </Link>
      </div>
    </div>
  );
}
