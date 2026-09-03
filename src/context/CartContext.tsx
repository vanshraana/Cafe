'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { MenuItem } from '@/types/database';

export interface CartSelectedOption {
  option_id: string;
  option_name: string;
  value_id: string;
  value_name: string;
  price_modifier: number;
}

export interface CartItem {
  cart_item_id: string; // unique ID in cart e.g. menuItemId + serialized options
  menu_item: MenuItem;
  quantity: number;
  selected_options: CartSelectedOption[];
  unit_price: number; // base price + sum of price_modifiers
  total_price: number; // unit_price * quantity
  special_instructions?: string;
}

interface CartContextType {
  cart: CartItem[];
  tableToken: string | null;
  cafeId: string | null;
  tableNumber: string | null;
  cafeName: string | null;
  taxRate: number;
  currencySymbol: string;
  lastOrderToken: string | null;
  setTableContext: (token: string, cafeId: string, tableNum: string, cafeName: string, taxRate: number, symbol: string) => void;
  setLastOrderToken: (token: string | null) => void;
  addToCart: (item: MenuItem, selectedOptions: CartSelectedOption[], quantity: number, specialInstructions?: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  getItemQuantityInCart: (menuItemId: string) => number;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  totalItemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'qr_cafe_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tableToken, setTableTokenState] = useState<string | null>(null);
  const [cafeId, setCafeId] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [cafeName, setCafeName] = useState<string | null>(null);
  const [taxRate, setTaxRate] = useState<number>(5.0);
  const [currencySymbol, setCurrencySymbol] = useState<string>('₹');
  const [lastOrderToken, setLastOrderTokenState] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart and active order token from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.cart && Array.isArray(parsed.cart)) {
          setCart(parsed.cart);
        }
        if (parsed.tableToken) setTableTokenState(parsed.tableToken);
        if (parsed.cafeId) setCafeId(parsed.cafeId);
        if (parsed.tableNumber) setTableNumber(parsed.tableNumber);
        if (parsed.cafeName) setCafeName(parsed.cafeName);
        if (parsed.taxRate) setTaxRate(parsed.taxRate);
        if (parsed.currencySymbol) setCurrencySymbol(parsed.currencySymbol);
        if (parsed.lastOrderToken) setLastOrderTokenState(parsed.lastOrderToken);
      }
    } catch (e) {
      console.error('Failed to load cart from storage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart and active order token to localStorage on changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ cart, tableToken, cafeId, tableNumber, cafeName, taxRate, currencySymbol, lastOrderToken })
      );
    } catch (e) {
      console.error('Failed to save cart to storage', e);
    }
  }, [cart, tableToken, cafeId, tableNumber, cafeName, taxRate, currencySymbol, lastOrderToken, isLoaded]);

  const setTableContext = useCallback((
    token: string,
    cId: string,
    tableNum: string,
    cName: string,
    tRate: number,
    symbol: string
  ) => {
    setTableTokenState((prevToken) => {
      if (prevToken && prevToken !== token) {
        setCart([]);
      }
      return token;
    });
    setCafeId(cId);
    setTableNumber(tableNum);
    setCafeName(cName);
    setTaxRate(tRate);
    setCurrencySymbol(symbol);
  }, []);

  const setLastOrderToken = useCallback((token: string | null) => {
    setLastOrderTokenState(token);
  }, []);

  const addToCart = useCallback((
    item: MenuItem,
    selectedOptions: CartSelectedOption[],
    quantity: number,
    specialInstructions?: string
  ) => {
    const optionsPrice = selectedOptions.reduce((acc, opt) => acc + opt.price_modifier, 0);
    const unitPrice = Number(item.price) + optionsPrice;
    
    const sortedOptionIds = [...selectedOptions]
      .map((o) => `${o.option_id}:${o.value_id}`)
      .sort()
      .join('|');
    
    const cartItemId = `${item.id}_${sortedOptionIds}_${(specialInstructions || '').trim().toLowerCase()}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((ci) => ci.cart_item_id === cartItemId);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        const existing = newCart[existingIndex];
        const newQty = existing.quantity + quantity;
        newCart[existingIndex] = {
          ...existing,
          quantity: newQty,
          total_price: existing.unit_price * newQty,
        };
        return newCart;
      } else {
        const newItem: CartItem = {
          cart_item_id: cartItemId,
          menu_item: item,
          quantity,
          selected_options: selectedOptions,
          unit_price: unitPrice,
          total_price: unitPrice * quantity,
          special_instructions: specialInstructions,
        };
        return [...prevCart, newItem];
      }
    });
  }, []);

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((ci) => {
          if (ci.cart_item_id === cartItemId) {
            const newQty = ci.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...ci,
              quantity: newQty,
              total_price: ci.unit_price * newQty,
            };
          }
          return ci;
        })
        .filter((ci): ci is CartItem => ci !== null);
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prevCart) => prevCart.filter((ci) => ci.cart_item_id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getItemQuantityInCart = useCallback((menuItemId: string) => {
    return cart
      .filter((ci) => ci.menu_item.id === menuItemId)
      .reduce((sum, ci) => sum + ci.quantity, 0);
  }, [cart]);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.total_price, 0), [cart]);
  const taxAmount = useMemo(() => (subtotal * taxRate) / 100, [subtotal, taxRate]);
  const totalAmount = useMemo(() => subtotal + taxAmount, [subtotal, taxAmount]);
  const totalItemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const contextValue = useMemo(() => ({
    cart,
    tableToken,
    cafeId,
    tableNumber,
    cafeName,
    taxRate,
    currencySymbol,
    lastOrderToken,
    setTableContext,
    setLastOrderToken,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getItemQuantityInCart,
    subtotal,
    taxAmount,
    totalAmount,
    totalItemCount,
  }), [
    cart,
    tableToken,
    cafeId,
    tableNumber,
    cafeName,
    taxRate,
    currencySymbol,
    lastOrderToken,
    setTableContext,
    setLastOrderToken,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getItemQuantityInCart,
    subtotal,
    taxAmount,
    totalAmount,
    totalItemCount,
  ]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
