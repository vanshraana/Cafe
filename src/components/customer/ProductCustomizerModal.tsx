'use client';

import React, { useState, useEffect } from 'react';
import { MenuItem, MenuItemOption, MenuItemOptionValue } from '@/types/database';
import { CartSelectedOption, useCart } from '@/context/CartContext';
import VegBadge from './VegBadge';
import { X, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';

interface ProductCustomizerModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductCustomizerModal({
  item,
  isOpen,
  onClose,
}: ProductCustomizerModalProps) {
  const { addToCart, currencySymbol } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, MenuItemOptionValue[]>>({});
  const [errorMsg, setErrorMsg] = useState('');

  // Initialize default options when modal opens with item
  useEffect(() => {
    if (item && item.options) {
      setQuantity(1);
      setSpecialInstructions('');
      setErrorMsg('');

      const defaults: Record<string, MenuItemOptionValue[]> = {};
      item.options.forEach((opt) => {
        if (opt.values && opt.values.length > 0) {
          const defaultVals = opt.values.filter((v) => v.is_default);
          if (defaultVals.length > 0) {
            defaults[opt.id] = defaultVals;
          } else if (opt.is_required && opt.min_selections >= 1) {
            defaults[opt.id] = [opt.values[0]];
          } else {
            defaults[opt.id] = [];
          }
        }
      });
      setSelectedOptions(defaults);
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleOptionSelect = (option: MenuItemOption, value: MenuItemOptionValue) => {
    setSelectedOptions((prev) => {
      const currentSelected = prev[option.id] || [];

      if (option.max_selections === 1) {
        return {
          ...prev,
          [option.id]: [value],
        };
      }

      const exists = currentSelected.some((v) => v.id === value.id);
      if (exists) {
        return {
          ...prev,
          [option.id]: currentSelected.filter((v) => v.id !== value.id),
        };
      } else {
        if (currentSelected.length >= option.max_selections) {
          return prev;
        }
        return {
          ...prev,
          [option.id]: [...currentSelected, value],
        };
      }
    });
  };

  const basePrice = Number(item.price);
  const optionsModifierTotal = Object.values(selectedOptions)
    .flat()
    .reduce((sum, val) => sum + Number(val.price_modifier), 0);
  
  const unitPrice = basePrice + optionsModifierTotal;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    if (item.options) {
      for (const opt of item.options) {
        const selected = selectedOptions[opt.id] || [];
        if (opt.is_required && selected.length < opt.min_selections) {
          setErrorMsg(`Please select an option for "${opt.name}"`);
          return;
        }
      }
    }

    const formattedOptions: CartSelectedOption[] = [];
    if (item.options) {
      item.options.forEach((opt) => {
        const selectedVals = selectedOptions[opt.id] || [];
        selectedVals.forEach((val) => {
          formattedOptions.push({
            option_id: opt.id,
            option_name: opt.name,
            value_id: val.id,
            value_name: val.name,
            price_modifier: Number(val.price_modifier),
          });
        });
      });
    }

    addToCart(item, formattedOptions, quantity, specialInstructions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 transition-opacity animate-in fade-in duration-200">
      <div className="bg-[#141211] w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#2E2A28] text-white">
        {/* Item Hero Image */}
        {item.image_url && (
          <div className="relative w-full h-48 sm:h-56 bg-[#0B0A0A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black transition-all cursor-pointer z-10 active:scale-95 touch-manipulation"
            >
              <X className="w-5 h-5 pointer-events-none" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#2A2624] flex items-start justify-between bg-[#1A1817] relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <VegBadge isVeg={item.is_veg} />
              {item.is_bestseller && (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#D8C3A5] text-[#0B0A0A] px-2 py-0.5 rounded-md">
                  <Sparkles className="w-3 h-3 text-[#0B0A0A]" /> Bestseller
                </span>
              )}
            </div>
            <h2 className="text-xl font-black text-white">
              {item.name}
            </h2>
            <p className="text-base font-black text-[#D8C3A5] mt-0.5">
              {currencySymbol}{basePrice.toFixed(2)}
            </p>
          </div>

          {!item.image_url && (
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#23201D] border border-[#2A2624] flex items-center justify-center text-[#A89F91] hover:text-white transition-all cursor-pointer active:scale-95 touch-manipulation"
            >
              <X className="w-5 h-5 pointer-events-none" />
            </button>
          )}
        </div>

        {/* Scrollable Customization Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs touch-pan-y">
          {item.description && (
            <p className="text-sm text-[#A89F91] leading-relaxed">
              {item.description}
            </p>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-900/40 border border-red-500 text-red-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Render Options */}
          {item.options && item.options.length > 0 && (
            <div className="space-y-6">
              {item.options.map((option) => {
                const currentSelected = selectedOptions[option.id] || [];
                const isSingleSelect = option.max_selections === 1;

                return (
                  <div key={option.id} className="space-y-3 pt-3 border-t border-[#23201D]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-white">
                        {option.name}
                      </h4>
                      <span className="text-[10px] font-semibold text-[#A89F91] uppercase">
                        {option.is_required ? 'Required' : 'Optional'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {option.values?.map((value) => {
                        const isChecked = currentSelected.some((v) => v.id === value.id);
                        return (
                          <label
                            key={value.id}
                            onClick={() => handleOptionSelect(option, value)}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer active:scale-98 touch-manipulation ${
                              isChecked
                                ? 'bg-[#23201D] border-[#D8C3A5] text-[#D8C3A5]'
                                : 'bg-[#181615] border-[#2A2624] text-white hover:bg-[#23201D]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type={isSingleSelect ? 'radio' : 'checkbox'}
                                name={`option_${option.id}`}
                                checked={isChecked}
                                onChange={() => {}}
                                className="w-4 h-4 text-[#D8C3A5] focus:ring-[#D8C3A5] border-[#2A2624] cursor-pointer"
                              />
                              <span className="text-xs font-bold">
                                {value.name}
                              </span>
                            </div>

                            {Number(value.price_modifier) > 0 && (
                              <span className="text-xs font-bold text-[#D8C3A5]">
                                +{currencySymbol}{Number(value.price_modifier).toFixed(2)}
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Special Instructions */}
          <div className="pt-3 border-t border-[#23201D]">
            <label className="block text-xs font-extrabold text-white mb-2">
              Special Cooking Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Less sugar, extra crispy, no onions..."
              className="w-full p-3 bg-[#181615] border border-[#2A2624] rounded-xl text-xs text-white placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#D8C3A5]"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-[#2A2624] bg-[#181615] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[#A89F91]">
              Quantity
            </span>
            <div className="flex items-center gap-3 bg-[#0B0A0A] border border-[#2A2624] rounded-xl p-1 shadow-inner">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-[#23201D] hover:bg-[#2E2A28] flex items-center justify-center text-[#D8C3A5] font-bold transition-all cursor-pointer active:scale-95 touch-manipulation"
              >
                <Minus className="w-4 h-4 pointer-events-none" />
              </button>
              <span className="text-sm font-black text-white w-6 text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg bg-[#23201D] hover:bg-[#2E2A28] flex items-center justify-center text-[#D8C3A5] font-bold transition-all cursor-pointer active:scale-95 touch-manipulation"
              >
                <Plus className="w-4 h-4 pointer-events-none" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-3.5 px-4 bg-[#D8C3A5] hover:bg-[#c9b293] text-[#0B0A0A] font-black rounded-2xl flex items-center justify-between shadow-xl transition-all cursor-pointer active:scale-95 touch-manipulation"
          >
            <span className="flex items-center gap-2 text-sm uppercase tracking-wider">
              <ShoppingBag className="w-4 h-4 text-[#0B0A0A] pointer-events-none" />
              <span>Add to Cart</span>
            </span>
            <span className="text-base font-black">
              {currencySymbol}{totalPrice.toFixed(2)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
