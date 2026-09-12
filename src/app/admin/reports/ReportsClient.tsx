'use client';

import React, { useState, useMemo } from 'react';
import { Profile, Order } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Award,
  PieChart,
  Sparkles,
  Banknote,
  CreditCard,
  Clock,
} from 'lucide-react';

export interface TopProductMetric {
  itemName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface CategoryMetric {
  categoryName: string;
  itemCount: number;
  totalSales: number;
}

export interface HourlyMetric {
  hour: number;
  label: string;
  orderCount: number;
}

interface ReportsClientProps {
  profile: Profile;
  initialOrders: Order[];
}

export default function ReportsClient({
  profile,
  initialOrders,
}: ReportsClientProps) {
  const [timeRange, setTimeRange] = useState<'TODAY' | '7DAYS' | '30DAYS' | 'ALL'>('TODAY');

  const currencySymbol = profile.cafe?.currency_symbol || '₹';

  // Filter orders dynamically based on selected timeRange
  const filteredOrders = useMemo(() => {
    const now = new Date();
    return initialOrders.filter((order) => {
      const orderDate = new Date(order.created_at);
      if (timeRange === 'TODAY') {
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return orderDate >= startOfToday;
      }
      if (timeRange === '7DAYS') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= sevenDaysAgo;
      }
      if (timeRange === '30DAYS') {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return orderDate >= thirtyDaysAgo;
      }
      return true; // 'ALL'
    });
  }, [initialOrders, timeRange]);

  // Compute metrics dynamically from filteredOrders
  const {
    totalSales,
    totalOrdersCount,
    averageOrderValue,
    topProducts,
    categoryMetrics,
    paymentMethodBreakdown,
    hourlyDistribution,
  } = useMemo(() => {
    const completedOrders = filteredOrders.filter((o) => o.status !== 'CANCELLED');
    const sales = completedOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const count = completedOrders.length;
    const aov = count > 0 ? sales / count : 0;

    // Top Products
    const productMap = new Map<string, { quantity: number; revenue: number }>();
    completedOrders.forEach((o) => {
      o.items?.forEach((item: any) => {
        const name = item.item_name || 'Item';
        const existing = productMap.get(name) || { quantity: 0, revenue: 0 };
        productMap.set(name, {
          quantity: existing.quantity + (item.quantity || 1),
          revenue: existing.revenue + Number(item.total_price || 0),
        });
      });
    });

    const topProds: TopProductMetric[] = Array.from(productMap.entries())
      .map(([itemName, stat]) => ({
        itemName,
        totalQuantity: stat.quantity,
        totalRevenue: stat.revenue,
      }))
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, 10);

    // Category Metrics
    const categoryMap = new Map<string, { count: number; sales: number }>();
    completedOrders.forEach((o) => {
      o.items?.forEach((item: any) => {
        const catName = item.menu_item?.category?.name || 'General';
        const existing = categoryMap.get(catName) || { count: 0, sales: 0 };
        categoryMap.set(catName, {
          count: existing.count + (item.quantity || 1),
          sales: existing.sales + Number(item.total_price || 0),
        });
      });
    });

    const catMetrics: CategoryMetric[] = Array.from(categoryMap.entries()).map(
      ([categoryName, stat]) => ({
        categoryName,
        itemCount: stat.count,
        totalSales: stat.sales,
      })
    );

    // Payment Breakdown
    let cashCount = 0;
    let onlineCount = 0;
    let cashAmount = 0;
    let onlineAmount = 0;

    filteredOrders.forEach((o) => {
      const payment = o.payments && o.payments.length > 0 ? o.payments[0] : null;
      if (payment) {
        if (payment.payment_method === 'CASH') {
          cashCount++;
          if (payment.status === 'PAID') cashAmount += Number(payment.amount || 0);
        } else {
          onlineCount++;
          if (payment.status === 'PAID') onlineAmount += Number(payment.amount || 0);
        }
      }
    });

    // Hourly Distribution
    const hourlyCounts = new Array(24).fill(0);
    filteredOrders.forEach((o) => {
      const hour = new Date(o.created_at).getHours();
      hourlyCounts[hour]++;
    });

    const hourlyDist: HourlyMetric[] = hourlyCounts.map((c, h) => ({
      hour: h,
      label: `${h}:00`,
      orderCount: c,
    }));

    return {
      totalSales: sales,
      totalOrdersCount: count,
      averageOrderValue: aov,
      topProducts: topProds,
      categoryMetrics: catMetrics,
      paymentMethodBreakdown: { cashCount, onlineCount, cashAmount, onlineAmount },
      hourlyDistribution: hourlyDist,
    };
  }, [filteredOrders]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col lg:flex-row">
      <AdminSidebar
        cafeName={profile.cafe?.name}
        userRole={profile.role}
        userName={profile.full_name || undefined}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pt-20 lg:pt-8 overflow-y-auto w-full min-w-0">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#2C221E] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A2E19]" />
              <span>Sales Reports & Analytics</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Data-driven insights for café revenue, top menu items, and peak hours
            </p>
          </div>

          {/* Time Range Selector Tabs */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-[#E6DEC6] shadow-2xs overflow-x-auto no-scrollbar w-full sm:w-auto self-start sm:self-auto">
            {(['TODAY', '7DAYS', '30DAYS', 'ALL'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  timeRange === range
                    ? 'bg-[#4A2E19] text-[#D4B896] shadow-xs'
                    : 'text-[#6E5D53] hover:bg-[#FAF8F5]'
                }`}
              >
                {range === 'TODAY'
                  ? 'Today'
                  : range === '7DAYS'
                  ? 'Last 7 Days'
                  : range === '30DAYS'
                  ? 'Last 30 Days'
                  : 'All Time'}
              </button>
            ))}
          </div>
        </div>

        {/* Primary KPIs Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Total Sales Revenue</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-800">
              {currencySymbol}{totalSales.toFixed(2)}
            </p>
            <p className="text-[11px] text-[#6E5D53]">
              Completed orders ({timeRange === 'TODAY' ? 'Today' : timeRange === '7DAYS' ? 'Last 7 Days' : timeRange === '30DAYS' ? 'Last 30 Days' : 'All Time'})
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Total Orders</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-[#2C221E]">{totalOrdersCount}</p>
            <p className="text-[11px] text-[#6E5D53]">Orders processed</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#E6DEC6] shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-[#6E5D53]">
              <span className="text-xs font-extrabold uppercase">Average Order Value (AOV)</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-[#4A2E19]">
              {currencySymbol}{averageOrderValue.toFixed(2)}
            </p>
            <p className="text-[11px] text-[#6E5D53]">Average basket size</p>
          </div>
        </div>

        {/* Middle Grid: Top Selling Products & Payment Method Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Selling Products (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E6DEC6] p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6DEC6]/60 pb-3">
              <h2 className="text-base font-extrabold text-[#2C221E] flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Top Selling Menu Items</span>
              </h2>
              <span className="text-xs font-semibold text-[#6E5D53]">By Quantity Sold</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#6E5D53] font-extrabold uppercase border-b border-[#E6DEC6]">
                  <tr>
                    <th className="p-3">Rank</th>
                    <th className="p-3">Item Name</th>
                    <th className="p-3 text-center">Units Sold</th>
                    <th className="p-3 text-right">Total Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DEC6]/40">
                  {topProducts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-[#9E8C82]">
                        No sales recorded for selected time period
                      </td>
                    </tr>
                  ) : (
                    topProducts.map((prod, idx) => (
                      <tr key={prod.itemName} className="hover:bg-[#FAF8F5]/60 transition-colors">
                        <td className="p-3 font-black text-[#4A2E19]">#{idx + 1}</td>
                        <td className="p-3 font-bold text-[#2C221E]">{prod.itemName}</td>
                        <td className="p-3 text-center font-bold">{prod.totalQuantity}</td>
                        <td className="p-3 text-right font-black text-[#2C221E]">
                          {currencySymbol}{prod.totalRevenue.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Breakdown (1 col) */}
          <div className="bg-white rounded-2xl border border-[#E6DEC6] p-6 shadow-2xs space-y-4">
            <div className="border-b border-[#E6DEC6]/60 pb-3">
              <h2 className="text-base font-extrabold text-[#2C221E] flex items-center gap-2">
                <PieChart className="w-5 h-5 text-[#4A2E19]" />
                <span>Payment Method Share</span>
              </h2>
            </div>

            <div className="space-y-4 text-xs">
              {/* Cash / Counter */}
              <div className="p-4 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#2C221E] flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-amber-700" /> Counter / Cash
                  </span>
                  <span className="font-black text-amber-800">
                    {paymentMethodBreakdown.cashCount} Orders
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#2C221E]">
                  <span>Collected</span>
                  <span>{currencySymbol}{paymentMethodBreakdown.cashAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Online / Digital */}
              <div className="p-4 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#2C221E] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-blue-600" /> Online / Digital
                  </span>
                  <span className="font-black text-blue-700">
                    {paymentMethodBreakdown.onlineCount} Orders
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#2C221E]">
                  <span>Collected</span>
                  <span>{currencySymbol}{paymentMethodBreakdown.onlineAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Performance Breakdown */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] p-6 shadow-2xs space-y-4">
          <div className="border-b border-[#E6DEC6]/60 pb-3">
            <h2 className="text-base font-extrabold text-[#2C221E] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Category Performance</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {categoryMetrics.length === 0 ? (
              <p className="col-span-full text-center text-xs text-[#9E8C82] py-4">
                No category data for selected time period
              </p>
            ) : (
              categoryMetrics.map((cat) => (
                <div
                  key={cat.categoryName}
                  className="bg-[#FAF8F5] border border-[#E6DEC6] p-4 rounded-xl space-y-1 text-center"
                >
                  <p className="text-xs font-extrabold text-[#2C221E] truncate">{cat.categoryName}</p>
                  <p className="text-lg font-black text-[#4A2E19]">
                    {currencySymbol}{cat.totalSales.toFixed(2)}
                  </p>
                  <p className="text-[10px] text-[#6E5D53]">{cat.itemCount} items sold</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
