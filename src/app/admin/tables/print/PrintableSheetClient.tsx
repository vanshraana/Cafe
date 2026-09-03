'use client';

import React, { useEffect } from 'react';
import { CafeTable, Cafe } from '@/types/database';
import TableQRCodeCard from '@/components/admin/TableQRCodeCard';
import { Printer, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface PrintableSheetClientProps {
  tables: CafeTable[];
  cafe: Cafe;
}

export default function PrintableSheetClient({ tables, cafe }: PrintableSheetClientProps) {
  useEffect(() => {
    // Auto trigger print dialog on mount if desired
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-8 text-[#2C221E] print:bg-white print:p-0">
      {/* Top Header (Hidden on Print) */}
      <div className="max-w-5xl mx-auto mb-8 flex items-center justify-between print:hidden">
        <Link
          href="/admin/tables"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A2E19] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Table Management</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 bg-[#4A2E19] text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2 hover:bg-[#382212] transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print All QR Cards</span>
          </button>
        </div>
      </div>

      {/* Printable Cards Grid */}
      <main className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 print:grid-cols-2 print:gap-6">
        {tables.map((table) => (
          <div key={table.id} className="print:break-inside-avoid">
            <TableQRCodeCard table={table} cafe={cafe} />
          </div>
        ))}
      </main>
    </div>
  );
}
