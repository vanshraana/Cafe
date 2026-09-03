import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ReportsClient, { TopProductMetric, CategoryMetric, HourlyMetric } from './ReportsClient';

export default async function AdminReportsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/reports');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  const cafeId = profile.cafe_id;

  // 1. Fetch Orders for calculations
  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(
        item_name,
        quantity,
        total_price,
        menu_item:menu_items(
          category:categories(name)
        )
      ),
      payments(*)
    `)
    .eq('cafe_id', cafeId);

  const safeOrders = orders || [];
  const completedOrders = safeOrders.filter((o) => o.status !== 'CANCELLED');

  const totalSales = completedOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const totalOrdersCount = completedOrders.length;
  const averageOrderValue = totalOrdersCount > 0 ? totalSales / totalOrdersCount : 0;

  // 2. Compute Top Products
  const productMap = new Map<string, { quantity: number; revenue: number }>();
  completedOrders.forEach((o) => {
    o.items?.forEach((item: any) => {
      const existing = productMap.get(item.item_name) || { quantity: 0, revenue: 0 };
      productMap.set(item.item_name, {
        quantity: existing.quantity + item.quantity,
        revenue: existing.revenue + Number(item.total_price),
      });
    });
  });

  const topProducts: TopProductMetric[] = Array.from(productMap.entries())
    .map(([itemName, stat]) => ({
      itemName,
      totalQuantity: stat.quantity,
      totalRevenue: stat.revenue,
    }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 10);

  // 3. Compute Category Metrics
  const categoryMap = new Map<string, { count: number; sales: number }>();
  completedOrders.forEach((o) => {
    o.items?.forEach((item: any) => {
      const catName = item.menu_item?.category?.name || 'General';
      const existing = categoryMap.get(catName) || { count: 0, sales: 0 };
      categoryMap.set(catName, {
        count: existing.count + item.quantity,
        sales: existing.sales + Number(item.total_price),
      });
    });
  });

  const categoryMetrics: CategoryMetric[] = Array.from(categoryMap.entries()).map(
    ([categoryName, stat]) => ({
      categoryName,
      itemCount: stat.count,
      totalSales: stat.sales,
    })
  );

  // 4. Compute Payment Method Breakdown
  let cashCount = 0;
  let onlineCount = 0;
  let cashAmount = 0;
  let onlineAmount = 0;

  safeOrders.forEach((o) => {
    const payment = o.payments && o.payments.length > 0 ? o.payments[0] : null;
    if (payment) {
      if (payment.payment_method === 'CASH') {
        cashCount++;
        if (payment.status === 'PAID') cashAmount += Number(payment.amount);
      } else {
        onlineCount++;
        if (payment.status === 'PAID') onlineAmount += Number(payment.amount);
      }
    }
  });

  // 5. Hourly Distribution
  const hourlyCounts = new Array(24).fill(0);
  safeOrders.forEach((o) => {
    const hour = new Date(o.created_at).getHours();
    hourlyCounts[hour]++;
  });

  const hourlyDistribution: HourlyMetric[] = hourlyCounts.map((count, hour) => ({
    hour,
    label: `${hour}:00`,
    orderCount: count,
  }));

  return (
    <ReportsClient
      profile={profile}
      totalSales={totalSales}
      totalOrdersCount={totalOrdersCount}
      averageOrderValue={averageOrderValue}
      topProducts={topProducts}
      categoryMetrics={categoryMetrics}
      paymentMethodBreakdown={{ cashCount, onlineCount, cashAmount, onlineAmount }}
      hourlyDistribution={hourlyDistribution}
    />
  );
}
