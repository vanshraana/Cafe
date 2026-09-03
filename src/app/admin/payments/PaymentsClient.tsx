'use client';

import React, { useState } from 'react';
import { Payment, Profile, Order } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import { CreditCard, Banknote, CheckCircle2, AlertCircle, RefreshCw, Loader2, Search, Printer } from 'lucide-react';

interface PaymentWithRelations extends Payment {
  order?: Order;
}

interface PaymentsClientProps {
  initialPayments: PaymentWithRelations[];
  profile: Profile;
}

export default function PaymentsClient({ initialPayments, profile }: PaymentsClientProps) {
  const [payments, setPayments] = useState<PaymentWithRelations[]>(initialPayments);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  const currencySymbol = profile.cafe?.currency_symbol || '₹';

  const handleMarkAsPaid = async (paymentId: string) => {
    setUpdatingId(paymentId);
    try {
      const res = await fetch('/api/admin/payments/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, newStatus: 'PAID' }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPayments((prev) =>
          prev.map((p) => (p.id === paymentId ? { ...p, status: 'PAID' } : p))
        );
      } else {
        alert(data.error || 'Failed to update payment');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter payments
  const filteredPayments = payments.filter((p) => {
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    if (methodFilter !== 'ALL' && p.payment_method !== methodFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchOrder = p.order?.order_number?.toLowerCase().includes(q) || false;
      const matchTable = p.order?.table?.table_number?.toLowerCase().includes(q) || false;
      const matchCustomer = p.order?.customer_name?.toLowerCase().includes(q) || false;
      return matchOrder || matchTable || matchCustomer;
    }
    return true;
  });

  const totalPaidRevenue = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalPendingAmount = payments
    .filter((p) => p.status === 'PENDING')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex">
      <AdminSidebar
        cafeName={profile.cafe?.name}
        userRole={profile.role}
        userName={profile.full_name || undefined}
      />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-[#2C221E] flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-[#4A2E19]" />
              <span>Payments & Financial Ledger</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Track café customer payments, counter cash collections & print B&W thermal receipts
            </p>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <p className="text-xs font-extrabold uppercase text-[#6E5D53]">Total Paid Revenue</p>
            <p className="text-3xl font-black text-emerald-700">
              {currencySymbol}{totalPaidRevenue.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <p className="text-xs font-extrabold uppercase text-[#6E5D53]">Pending Payments</p>
            <p className="text-3xl font-black text-amber-600">
              {currencySymbol}{totalPendingAmount.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <p className="text-xs font-extrabold uppercase text-[#6E5D53]">Total Transactions</p>
            <p className="text-3xl font-black text-[#2C221E]">{payments.length}</p>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E6DEC6] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order #, table..."
              className="w-full pl-9 pr-4 py-2 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#4A2E19]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>

            {/* Method Filter */}
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="p-2 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold focus:outline-none"
            >
              <option value="ALL">All Methods</option>
              <option value="CASH">Counter / Cash</option>
              <option value="ONLINE">Online / Digital</option>
            </select>
          </div>
        </div>

        {/* Payments Ledger Table */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] shadow-2xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#E6DEC6] text-[#6E5D53] font-extrabold uppercase tracking-wider">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Table</th>
                <th className="p-4">Method</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DEC6]/50">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                  <td className="p-4 font-black text-[#4A2E19]">
                    #{p.order?.order_number || 'N/A'}
                  </td>
                  <td className="p-4 font-bold text-[#2C221E]">
                    Table {p.order?.table?.table_number || '--'}
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 font-bold text-[#2C221E]">
                      {p.payment_method === 'CASH' ? (
                        <>
                          <Banknote className="w-3.5 h-3.5 text-amber-700" /> Pay at Counter
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5 text-blue-600" /> Pay Online
                        </>
                      )}
                    </span>
                  </td>
                  <td className="p-4 font-black text-[#2C221E] text-sm">
                    {currencySymbol}{Number(p.amount).toFixed(2)}
                  </td>
                  <td className="p-4">
                    {p.status === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Paid
                      </span>
                    ) : p.status === 'PENDING' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                        <RefreshCw className="w-3 h-3 text-amber-600" /> Pending
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">
                        <AlertCircle className="w-3 h-3" /> {p.status}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-[#6E5D53] text-[11px]">
                    {new Date(p.created_at).toLocaleString()}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {p.status === 'PENDING' && (
                      <button
                        onClick={() => handleMarkAsPaid(p.id)}
                        disabled={updatingId === p.id}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-[11px] transition-all cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                      >
                        {updatingId === p.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Mark Paid</span>
                          </>
                        )}
                      </button>
                    )}

                    {p.order && (
                      <button
                        onClick={() => setPrintingOrder(p.order!)}
                        className="px-3 py-1.5 rounded-lg bg-[#4A2E19] hover:bg-[#382212] text-white font-extrabold text-[11px] transition-all cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                        title="Print Thermal B&W Bill"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#D4B896]" />
                        <span>Print Bill</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Thermal Receipt Print Modal */}
      <ThermalReceiptModal
        order={printingOrder}
        isOpen={!!printingOrder}
        onClose={() => setPrintingOrder(null)}
      />
    </div>
  );
}
