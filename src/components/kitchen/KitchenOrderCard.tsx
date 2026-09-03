'use client';

import React, { useState } from 'react';
import { Order, OrderStatus } from '@/types/database';
import { Clock, AlertTriangle, CheckCircle2, Flame, Utensils, Loader2, Printer } from 'lucide-react';

interface KitchenOrderCardProps {
  order: Order;
  onStatusUpdate: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  onPrintReceipt?: (order: Order) => void;
}

export default function KitchenOrderCard({ order, onStatusUpdate, onPrintReceipt }: KitchenOrderCardProps) {
  const [loading, setLoading] = useState(false);

  const tableNumber = order.table?.table_number || '??';
  const currencySymbol = order.cafe?.currency_symbol || '₹';

  // Format time elapsed e.g. "4 mins ago"
  const getTimeElapsed = (createdAt: string) => {
    const elapsedMs = Date.now() - new Date(createdAt).getTime();
    const mins = Math.floor(elapsedMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ago`;
  };

  const handleAction = async (nextStatus: OrderStatus) => {
    setLoading(true);
    try {
      await onStatusUpdate(order.id, nextStatus);
    } finally {
      setLoading(false);
    }
  };

  const renderActionButton = () => {
    switch (order.status) {
      case 'PENDING':
      case 'CONFIRMED':
        return (
          <button
            disabled={loading}
            onClick={() => handleAction('PREPARING')}
            className="flex-1 py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Flame className="w-4 h-4" />
                <span>Start Prep</span>
              </>
            )}
          </button>
        );

      case 'PREPARING':
        return (
          <button
            disabled={loading}
            onClick={() => handleAction('READY')}
            className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Ready</span>
              </>
            )}
          </button>
        );

      case 'READY':
        return (
          <button
            disabled={loading}
            onClick={() => handleAction('SERVED')}
            className="flex-1 py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Utensils className="w-4 h-4" />
                <span>Mark Served</span>
              </>
            )}
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`bg-white rounded-2xl border shadow-xs flex flex-col justify-between overflow-hidden transition-all ${
        order.status === 'PENDING'
          ? 'border-amber-400 ring-2 ring-amber-400/30'
          : order.status === 'PREPARING'
          ? 'border-blue-400 ring-2 ring-blue-400/30'
          : order.status === 'READY'
          ? 'border-emerald-400 ring-2 ring-emerald-400/30'
          : 'border-[#E6DEC6]'
      }`}
    >
      {/* Card Header: Table Number & Order Number */}
      <div
        className={`p-4 flex items-center justify-between border-b ${
          order.status === 'PENDING'
            ? 'bg-amber-50 border-amber-200'
            : order.status === 'PREPARING'
            ? 'bg-blue-50 border-blue-200'
            : order.status === 'READY'
            ? 'bg-emerald-50 border-emerald-200'
            : 'bg-[#FAF8F5] border-[#E6DEC6]'
        }`}
      >
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6E5D53]">
            TABLE
          </span>
          <h3 className="text-2xl font-black text-[#2C221E] leading-none">
            {tableNumber}
          </h3>
        </div>

        <div className="text-right">
          <span className="text-sm font-black text-[#4A2E19] block">
            #{order.order_number}
          </span>
          <span className="text-[10px] font-semibold text-[#6E5D53] inline-flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3" />
            {getTimeElapsed(order.created_at)}
          </span>
        </div>
      </div>

      {/* Card Body: Items & Customization */}
      <div className="p-4 space-y-4 flex-1">
        {/* Customer Note */}
        {order.special_instructions && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
            <div>
              <span className="text-[10px] uppercase font-extrabold block text-amber-800">
                Order Note:
              </span>
              <span>{order.special_instructions}</span>
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="space-y-3 divide-y divide-[#E6DEC6]/40">
          {order.items?.map((item) => (
            <div key={item.id} className="pt-2 first:pt-0 space-y-1">
              <div className="flex items-start gap-2.5">
                <span className="inline-flex items-center justify-center px-2 py-1 rounded-lg bg-[#4A2E19] text-white font-black text-xs flex-shrink-0">
                  {item.quantity}×
                </span>
                <div>
                  <h4 className="text-sm font-black text-[#2C221E] leading-snug">
                    {item.item_name}
                  </h4>

                  {/* Options */}
                  {item.options && item.options.length > 0 && (
                    <div className="text-xs text-[#4A2E19] font-medium space-y-0.5 mt-0.5">
                      {item.options.map((o) => (
                        <div key={o.id} className="inline-block bg-[#FAF8F5] border border-[#E6DEC6] px-2 py-0.5 rounded-md mr-1.5 mb-1">
                          {o.option_name}: <strong className="font-bold">{o.option_value_name}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Item special instruction */}
                  {item.special_instructions && (
                    <p className="text-xs text-red-700 font-bold mt-1 bg-red-50 p-1.5 rounded-md border border-red-200">
                      ⚠️ Note: {item.special_instructions}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card Footer: Action Button & Print Receipt */}
      <div className="p-4 bg-[#FAF8F5] border-t border-[#E6DEC6]/80 space-y-2">
        <div className="flex items-center justify-between text-xs text-[#6E5D53] pb-1">
          <span>Customer: {order.customer_name || 'Walk-in Guest'}</span>
          <span className="font-bold text-[#2C221E]">
            {currencySymbol}{Number(order.total_amount).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {renderActionButton()}
          {onPrintReceipt && (
            <button
              onClick={() => onPrintReceipt(order)}
              className="p-2.5 rounded-xl bg-[#2C1A14] text-[#D4B896] hover:bg-[#1A120E] transition-all cursor-pointer flex-shrink-0"
              title="Print Thermal B&W Bill"
            >
              <Printer className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
