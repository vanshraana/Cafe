import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminDashboardClient from './AdminDashboardClient';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin');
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

  // Fetch orders for today with full nested relations for thermal billing & recent orders
  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      cafe:cafes(*),
      table:tables(*),
      items:order_items(
        *,
        options:order_item_options(*)
      )
    `)
    .eq('cafe_id', cafeId)
    .order('created_at', { ascending: false });

  const safeOrders = orders || [];
  
  // Calculate today's metrics
  const todaySales = safeOrders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const todayOrdersCount = safeOrders.length;
  const pendingCount = safeOrders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED').length;
  const preparingCount = safeOrders.filter((o) => o.status === 'PREPARING').length;
  const readyCount = safeOrders.filter((o) => o.status === 'READY').length;

  return (
    <AdminDashboardClient
      profile={profile}
      todaySales={todaySales}
      todayOrdersCount={todayOrdersCount}
      pendingCount={pendingCount}
      preparingCount={preparingCount}
      readyCount={readyCount}
      recentOrders={safeOrders.slice(0, 10)}
    />
  );
}
