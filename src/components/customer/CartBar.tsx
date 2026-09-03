'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartBar() {
  const { totalItemCount, subtotal, currencySymbol, tableToken } = useCart();

  if (totalItemCount === 0 || !tableToken) return null;

  return (
    <div className="fixed bottom-4 inset-x-4 max-w-md mx-auto z-40 animate-in slide-in-from-bottom-6 duration-300">
      <Link
        href={`/menu/${tableToken}/cart`}
        className="w-full bg-[#181615] text-white p-4 rounded-2xl shadow-2xl border border-[#D8C3A5]/40 flex items-center justify-between hover:bg-[#23201D] transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D8C3A5] flex items-center justify-center text-[#0B0A0A] font-black relative">
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-[#0B0A0A]">
              {totalItemCount}
            </span>
          </div>
          <div>
            <p className="text-xs text-[#A89F91] uppercase font-extrabold tracking-wider">
              {totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'} Added
            </p>
            <p className="text-base font-black text-[#D8C3A5]">
              {currencySymbol}{subtotal.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#D8C3A5] bg-[#0B0A0A] px-3.5 py-2 rounded-xl border border-[#D8C3A5]/40 group-hover:translate-x-1 transition-transform">
          <span>View Cart</span>
          <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
        </div>
      </Link>
    </div>
  );
}
