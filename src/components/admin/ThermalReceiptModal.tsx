'use client';

import React, { useRef } from 'react';
import { Order } from '@/types/database';
import { Printer, X } from 'lucide-react';

interface ThermalReceiptModalProps {
  order?: Order | null;
  orders?: Order[] | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ThermalReceiptModal({
  order,
  orders,
  isOpen,
  onClose,
}: ThermalReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const targetOrders = orders && orders.length > 0 ? orders : order ? [order] : [];
  if (targetOrders.length === 0) return null;

  const isCombined = targetOrders.length > 1;
  const primaryOrder = targetOrders[0];

  const cafeName = primaryOrder.cafe?.name || 'The House of Oldmates';
  const cafeAddress = primaryOrder.cafe?.address || '131, Model Town, Sonipat';
  const cafePhone = primaryOrder.cafe?.phone || '+91 81999 88868';
  const currencySymbol = primaryOrder.cafe?.currency_symbol || '₹';
  const tableNumber =
    targetOrders.find((o) => o.table?.table_number)?.table?.table_number || '??';

  const paymentMethod =
    primaryOrder.payments && primaryOrder.payments.length > 0
      ? primaryOrder.payments[0].payment_method
      : 'CASH';

  const customerName = Array.from(
    new Set(targetOrders.map((o) => o.customer_name).filter(Boolean))
  ).join(', ');

  const customerPhone = Array.from(
    new Set(targetOrders.map((o) => o.customer_phone).filter(Boolean))
  ).join(', ');

  const orderNumbersLabel = targetOrders
    .map((o) => `#${o.order_number}`)
    .join(', ');

  const handlePrint = () => {
    window.print();
  };

  // Find latest order date
  const latestOrderDate = targetOrders.reduce((latest, o) => {
    const d = new Date(o.created_at);
    return d > latest ? d : latest;
  }, new Date(primaryOrder.created_at));

  const formattedDate = latestOrderDate.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const subtotalNum = targetOrders.reduce(
    (sum, o) => sum + Number(o.subtotal || 0),
    0
  );
  const taxNum = targetOrders.reduce(
    (sum, o) => sum + Number(o.tax_amount || 0),
    0
  );
  const totalNum = targetOrders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      {/* Modal Container */}
      <div className="bg-white text-black w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-gray-300 print:shadow-none print:border-none print:w-full print:max-w-none print:rounded-none">
        {/* Screen Header (Hidden on Print) */}
        <div className="bg-[#1A120E] text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-[#D4B896]" />
            <h3 className="text-sm font-black tracking-wide">
              {isCombined ? 'Print Combined Thermal Receipt' : 'Print Thermal Receipt'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#2C1A14] flex items-center justify-center text-gray-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Thermal Receipt Body */}
        <div className="p-6 bg-white overflow-y-auto max-h-[75vh] print:max-h-none print:p-0">
          <div
            ref={receiptRef}
            id="printable-receipt-area"
            className="mx-auto w-[280px] sm:w-[300px] text-black font-mono text-xs leading-tight select-text print:w-[72mm] print:mx-0"
          >
            {/* Header / Logo Info */}
            <div className="text-center space-y-1 mb-3">
              {/* Logo */}
              <div className="w-12 h-12 mx-auto mb-1 bg-black p-1 rounded-xl flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/house-of-oldmates-logo.png"
                  alt="The House of Oldmates Logo"
                  className="w-full h-full object-contain filter invert"
                />
              </div>
              <h1 className="text-sm font-black uppercase tracking-wider">{cafeName}</h1>
              <p className="text-[11px] leading-tight">{cafeAddress}</p>
              <p className="text-[11px]">Ph: {cafePhone}</p>
            </div>

            <div className="text-center font-bold tracking-widest my-2 uppercase text-[11px]">
              - - - - - - - - - - - - - - - - - - - - - - -
            </div>

            {/* Receipt Metadata */}
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="font-bold">
                  {isCombined ? 'COMBINED TAX INVOICE' : 'TAX INVOICE / BILL'}
                </span>
                <span className="font-black">
                  {isCombined ? `${targetOrders.length} Orders` : `#${primaryOrder.order_number}`}
                </span>
              </div>
              {isCombined && (
                <div className="flex justify-between items-start gap-1">
                  <span>Orders:</span>
                  <span className="font-black text-right break-all">{orderNumbersLabel}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span>Table:</span>
                <span className="font-black text-sm">Table {tableNumber}</span>
              </div>
              {customerName && (
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{customerName}</span>
                </div>
              )}
              {customerPhone && (
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <span>{customerPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold">{paymentMethod}</span>
              </div>
            </div>

            <div className="text-center font-bold tracking-widest my-2 uppercase text-[11px]">
              - - - - - - - - - - - - - - - - - - - - - - -
            </div>

            {/* Items Header */}
            <div className="flex justify-between font-bold text-[11px] pb-1 border-b border-black">
              <span>QTY ITEM</span>
              <span>AMOUNT</span>
            </div>

            {/* Items List */}
            <div className="divide-y divide-dashed divide-gray-400 py-1">
              {targetOrders.flatMap((ord) =>
                (ord.items || []).map((item) => {
                  const qty = item.quantity ?? 1;
                  const itemName = item.item_name || 'Item';
                  const totalPriceNum = Number(
                    item.total_price ?? (item.unit_price ?? 0) * qty
                  );
                  const formattedPrice = isNaN(totalPriceNum)
                    ? '0.00'
                    : totalPriceNum.toFixed(2);

                  return (
                    <div key={`${ord.id}-${item.id}`} className="py-1.5 space-y-0.5">
                      <div className="flex justify-between items-start">
                        <span className="font-black pr-2">
                          {qty} × {itemName}
                          {isCombined && (
                            <span className="font-normal text-[9px] text-gray-600 block">
                              (Order #{ord.order_number})
                            </span>
                          )}
                        </span>
                        <span className="font-bold flex-shrink-0">
                          {currencySymbol}{formattedPrice}
                        </span>
                      </div>

                      {item.options && item.options.length > 0 && (
                        <div className="pl-4 text-[10px] text-gray-700">
                          {item.options.map((opt) => (
                            <div key={opt.id}>
                              + {opt.option_name}: {opt.option_value_name}
                              {Number(opt.price_modifier) > 0 &&
                                ` (+${currencySymbol}${Number(opt.price_modifier).toFixed(2)})`}
                            </div>
                          ))}
                        </div>
                      )}

                      {item.special_instructions && (
                        <div className="pl-4 text-[10px] italic">
                          Note: {item.special_instructions}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="text-center font-bold tracking-widest my-2 uppercase text-[11px]">
              - - - - - - - - - - - - - - - - - - - - - - -
            </div>

            {/* Bill Financial Totals */}
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold">
                  {currencySymbol}{isNaN(subtotalNum) ? '0.00' : subtotalNum.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>GST Tax ({primaryOrder.cafe?.tax_rate || 5}%):</span>
                <span className="font-bold">
                  {currencySymbol}{isNaN(taxNum) ? '0.00' : taxNum.toFixed(2)}
                </span>
              </div>

              <div className="text-center font-bold tracking-widest my-1 uppercase text-[11px]">
                =============================================
              </div>

              <div className="flex justify-between text-sm font-black py-0.5">
                <span>TOTAL AMOUNT:</span>
                <span>
                  {currencySymbol}{isNaN(totalNum) ? '0.00' : totalNum.toFixed(2)}
                </span>
              </div>

              <div className="text-center font-bold tracking-widest my-1 uppercase text-[11px]">
                =============================================
              </div>
            </div>

            {/* Special Instructions Notes */}
            {targetOrders.some((o) => o.special_instructions) && (
              <div className="my-2 p-2 border border-black rounded text-[10px] font-bold space-y-1">
                {targetOrders
                  .filter((o) => o.special_instructions)
                  .map((o) => (
                    <div key={o.id}>
                      ORDER #{o.order_number} NOTE: {o.special_instructions}
                    </div>
                  ))}
              </div>
            )}

            {/* Footer */}
            <div className="text-center space-y-1 mt-4 pt-2 border-t border-black text-[10px]">
              <p className="font-bold uppercase tracking-wider">
                Thank you for visiting The House of Oldmates!
              </p>
              <p>Please visit us again soon</p>
              <p className="text-[9px] pt-1">*** Powered by Table QR System ***</p>
            </div>
          </div>
        </div>

        {/* Screen Footer Action Buttons (Hidden on Print) */}
        <div className="p-4 bg-gray-100 border-t border-gray-200 flex items-center justify-between gap-3 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            onClick={handlePrint}
            className="px-6 py-2.5 rounded-xl bg-[#1A120E] text-[#D4B896] font-black text-xs hover:bg-[#2C1A14] transition-colors cursor-pointer flex items-center gap-2 shadow-md"
          >
            <Printer className="w-4 h-4 text-[#D4B896]" />
            <span>Print {isCombined ? 'Combined ' : ''}Bill (B&W Thermal)</span>
          </button>
        </div>
      </div>

      {/* Global CSS for Clean ESC/POS Thermal Printing */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-receipt-area,
          #printable-receipt-area * {
            visibility: visible !important;
          }
          #printable-receipt-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 80mm !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            color: black !important;
            font-family: 'Courier New', Courier, monospace !important;
          }
        }
      `}</style>
    </div>
  );
}
