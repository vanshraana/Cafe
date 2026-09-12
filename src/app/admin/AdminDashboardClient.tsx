'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Profile, Order } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  Flame,
  CheckCircle2,
  UtensilsCrossed,
  FolderTree,
  QrCode,
  CreditCard,
  BarChart3,
  ExternalLink,
  ArrowRight,
  Printer,
} from 'lucide-react';

interface AdminDashboardClientProps {
  profile: Profile;
  todaySales: number;
  todayOrdersCount: number;
  pendingCount: number;
  preparingCount: number;
  readyCount: number;
  recentOrders: Order[];
}

export default function AdminDashboardClient({
  profile,
  todaySales,
  todayOrdersCount,
  pendingCount,
  preparingCount,
  readyCount,
  recentOrders,
}: AdminDashboardClientProps) {
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const currencySymbol = profile.cafe?.currency_symbol || '₹';

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col lg:flex-row">
      <AdminSidebar
        cafeName={profile.cafe?.name}
        userRole={profile.role}
        userName={profile.full_name || undefined}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pt-20 lg:pt-8 overflow-y-auto w-full min-w-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#4A2E19] text-white">
                {profile.role}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#2C221E]">
                {profile.cafe?.name || 'Café'} Dashboard
              </h1>
            </div>
            <p className="text-xs text-[#6E5D53] mt-1">
              Live operational overview and today's café performance metrics
            </p>
          </div>

          <Link
            href="/kitchen"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A2E19] text-[#FDFBF7] font-extrabold text-xs shadow-xs hover:bg-[#382212] transition-all self-start sm:self-auto"
          >
            <span>Open Kitchen KDS</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Today's Sales</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-emerald-800">
              {currencySymbol}{todaySales.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Today's Orders</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-800">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#2C221E]">{todayOrdersCount}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Pending Kitchen</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-800">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-amber-700">{pendingCount}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Preparing / Ready</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-800">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-blue-700">
              {preparingCount + readyCount}
            </p>
          </div>
        </div>

        {/* Quick Management Portals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Link
            href="/admin/menu"
            className="p-5 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-3 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2C221E]">Menu Items</h3>
              <p className="text-xs text-[#6E5D53] mt-0.5">Manage items & prices</p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-extrabold text-[#4A2E19]">
              <span>Manage Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link
            href="/admin/categories"
            className="p-5 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-3 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <FolderTree className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2C221E]">Categories</h3>
              <p className="text-xs text-[#6E5D53] mt-0.5">Organize categories</p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-extrabold text-[#4A2E19]">
              <span>Manage Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link
            href="/admin/tables"
            className="p-5 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-3 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2C221E]">Tables & QR</h3>
              <p className="text-xs text-[#6E5D53] mt-0.5">Generate QR standees</p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-extrabold text-[#4A2E19]">
              <span>Manage Tables</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          <Link
            href="/admin/reports"
            className="p-5 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-3 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#2C221E]">Sales Analytics</h3>
              <p className="text-xs text-[#6E5D53] mt-0.5">View performance reports</p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-extrabold text-[#4A2E19]">
              <span>View Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>

        {/* Recent Orders Section */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] p-4 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6DEC6]/60 pb-3">
            <h2 className="text-base font-extrabold text-[#2C221E]">Recent Orders</h2>
            <Link href="/kitchen" className="text-xs font-bold text-[#4A2E19] hover:underline">
              View All in KDS →
            </Link>
          </div>

          <div className="divide-y divide-[#E6DEC6]/40 text-xs">
            {recentOrders.length === 0 ? (
              <p className="p-4 text-center text-[#9E8C82]">No orders received yet today.</p>
            ) : (
              recentOrders.map((o) => (
                <div key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-black text-[#4A2E19] mr-2">#{o.order_number}</span>
                    <span className="font-bold text-[#2C221E]">Table {o.table?.table_number}</span>
                    <span className="text-[#6E5D53] ml-2">
                      ({o.items?.length || 0} {o.items?.length === 1 ? 'item' : 'items'})
                    </span>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span className="font-black text-[#2C221E]">
                      {currencySymbol}{Number(o.total_amount).toFixed(2)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FAF8F5] border border-[#E6DEC6]">
                      {o.status}
                    </span>
                    <button
                      onClick={() => setPrintingOrder(o)}
                      className="px-3 py-1.5 rounded-xl bg-[#4A2E19] hover:bg-[#382212] text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                      title="Print Thermal B&W Bill"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#D4B896]" />
                      <span>Print Bill</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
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
