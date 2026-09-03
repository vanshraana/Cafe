'use client';

import React from 'react';
import { MenuItem } from '@/types/database';
import VegBadge from './VegBadge';
import { Plus, Minus, Sparkles, SlidersHorizontal, Utensils } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface MenuItemCardProps {
  item: MenuItem;
  onOpenCustomizer: (item: MenuItem) => void;
  onAddToCartAttempt?: (item: MenuItem) => void;
}

export default function MenuItemCard({
  item,
  onOpenCustomizer,
  onAddToCartAttempt,
}: MenuItemCardProps) {
  const { cart, addToCart, updateQuantity, getItemQuantityInCart, currencySymbol } = useCart();
  const quantityInCart = getItemQuantityInCart(item.id);
  const hasOptions = item.options && item.options.length > 0;

  // Find simple cart item ID if no options
  const simpleCartItemId = `${item.id}__`;
  const simpleCartItem = cart.find((ci) => ci.cart_item_id === simpleCartItemId || ci.menu_item.id === item.id);

  const handleAddClick = () => {
    if (onAddToCartAttempt) {
      onAddToCartAttempt(item);
      return;
    }

    if (hasOptions) {
      onOpenCustomizer(item);
    } else {
      addToCart(item, [], 1);
    }
  };

  return (
    <div className="bg-[#161413] rounded-2xl border border-[#2A2624] p-4 shadow-md hover:border-[#D8C3A5]/40 transition-all flex flex-col justify-between group touch-manipulation">
      <div>
        {/* Item Food Image (If Present) */}
        {item.image_url ? (
          <div className="relative w-full h-44 mb-3 rounded-xl overflow-hidden bg-[#0F0E0D] border border-[#23201D]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            {item.is_bestseller && (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#D8C3A5] text-[#0B0A0A] shadow-md px-2.5 py-1 rounded-lg">
                <Sparkles className="w-3 h-3 text-[#0B0A0A]" /> Bestseller
              </span>
            )}
          </div>
        ) : (
          <div className="relative w-full h-24 mb-3 rounded-xl bg-[#0F0E0D] border border-[#23201D] flex items-center justify-center text-[#A89F91]">
            <Utensils className="w-8 h-8 opacity-40 text-[#D8C3A5]" />
          </div>
        )}

        {/* Top Badges & Tags */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <VegBadge isVeg={item.is_veg} />
            {!item.image_url && item.is_bestseller && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#D8C3A5] text-[#0B0A0A] px-2 py-0.5 rounded-md">
                <Sparkles className="w-3 h-3 text-[#0B0A0A]" /> Bestseller
              </span>
            )}
          </div>
          {hasOptions && (
            <span className="text-[10px] font-bold text-[#D8C3A5] flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> Customisable
            </span>
          )}
        </div>

        {/* Item Name & Description */}
        <h3 className="text-base font-black text-white group-hover:text-[#D8C3A5] transition-colors">
          {item.name}
        </h3>
        {item.description && (
          <p className="text-xs text-[#A89F91] mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}
      </div>

      {/* Footer Price & Add / Quantity Button */}
      <div className="mt-4 pt-3 border-t border-[#23201D] flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[#A89F91] uppercase font-bold tracking-wider">Price</p>
          <p className="text-base font-black text-[#D8C3A5]">
            {currencySymbol}{Number(item.price).toFixed(2)}
          </p>
        </div>

        <div>
          {!onAddToCartAttempt && !hasOptions && quantityInCart > 0 ? (
            /* Inline Quantity Controller for Simple Items */
            <div className="flex items-center gap-2 bg-[#0F0E0D] border border-[#D8C3A5]/60 rounded-xl p-1 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  if (simpleCartItem) {
                    updateQuantity(simpleCartItem.cart_item_id, -1);
                  }
                }}
                className="w-7 h-7 rounded-lg bg-[#23201D] border border-[#2A2624] flex items-center justify-center text-[#D8C3A5] font-bold hover:bg-[#2E2A28] cursor-pointer active:scale-95 transition-all"
                title="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5 pointer-events-none" />
              </button>

              <span className="text-xs font-black text-white w-5 text-center">
                {quantityInCart}
              </span>

              <button
                type="button"
                onClick={() => addToCart(item, [], 1)}
                className="w-7 h-7 rounded-lg bg-[#23201D] border border-[#2A2624] flex items-center justify-center text-[#D8C3A5] font-bold hover:bg-[#2E2A28] cursor-pointer active:scale-95 transition-all"
                title="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5 pointer-events-none" />
              </button>
            </div>
          ) : (
            /* Single Add / Customise Button */
            <button
              type="button"
              onClick={handleAddClick}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 touch-manipulation ${
                hasOptions && quantityInCart > 0
                  ? 'bg-emerald-600 text-white border border-emerald-500 hover:bg-emerald-700'
                  : 'bg-[#D8C3A5] text-[#0B0A0A] border border-[#D8C3A5] hover:bg-[#c9b293]'
              }`}
            >
              <Plus className="w-3.5 h-3.5 text-[#0B0A0A] pointer-events-none" />
              <span>{hasOptions ? (quantityInCart > 0 ? `CUSTOMISE (${quantityInCart})` : 'ADD') : 'ADD'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
