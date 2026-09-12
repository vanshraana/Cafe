'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CafeTable, Cafe } from '@/types/database';
import { Download, Printer, QrCode, Sparkles } from 'lucide-react';

interface TableQRCodeCardProps {
  table: CafeTable;
  cafe: Cafe;
  baseUrl?: string;
}

export default function TableQRCodeCard({ table, cafe, baseUrl }: TableQRCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Fallback to current window origin if baseUrl not passed
  const origin = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const targetUrl = `${origin}/menu/${table.qr_token}`;

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#2C1A14',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR code generation error:', err));
  }, [targetUrl]);

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `The_House_of_Oldmates_Table_${table.table_number}_QR.png`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E6DEC6] p-6 shadow-md max-w-sm w-full mx-auto text-center space-y-4 print:border-0 print:shadow-none print:p-0">
      {/* Printable Card Container */}
      <div className="border-2 border-[#2C1A14] rounded-3xl p-6 bg-[#FAF7F2] space-y-4 shadow-inner">
        {/* Café Header */}
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-[#1A120E] p-1.5 border border-[#D4B896]/50 shadow-xs mb-2 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/house-of-oldmates-logo.png"
              alt="The House of Oldmates"
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-xl font-black text-[#2C1A14] tracking-tight">{cafe.name || 'The House of Oldmates'}</h2>
          <p className="text-[11px] font-bold text-[#6E5D53]">131, Model Town, Sonipat • Digital Table Menu</p>
        </div>

        {/* Large Table Number */}
        <div className="bg-[#2C1A14] text-[#D4B896] py-2 px-5 rounded-xl inline-block shadow-xs">
          <span className="text-[10px] font-extrabold uppercase tracking-widest block text-[#D4B896] leading-none">
            Dine-In
          </span>
          <span className="text-xl font-black leading-tight text-white">
            TABLE {table.table_number}
          </span>
        </div>

        {/* QR Image */}
        <div className="bg-white p-3 rounded-2xl border border-[#E6DEC6] inline-block shadow-xs">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR Code for Table ${table.table_number}`}
              className="w-48 h-48 mx-auto"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-[#9E8C82]">
              <QrCode className="w-8 h-8 animate-spin" />
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="space-y-1">
          <p className="text-xs font-black text-[#2C1A14] uppercase tracking-wider flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> SCAN TO ORDER & PAY
          </p>
          <p className="text-[10px] text-[#6E5D53] max-w-xs mx-auto">
            Point your smartphone camera at this QR code to view our live digital menu.
          </p>
        </div>
      </div>

      {/* Action Buttons (Hidden when printing) */}
      <div className="flex items-center justify-center gap-3 print:hidden pt-2">
        <button
          onClick={downloadQR}
          className="px-4 py-2 bg-[#FAF7F2] border border-[#E6DEC6] text-[#2C1A14] hover:bg-[#E6DEC6]/40 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PNG</span>
        </button>
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-[#2C1A14] text-[#D4B896] hover:bg-[#1A120E] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Card</span>
        </button>
      </div>
    </div>
  );
}
