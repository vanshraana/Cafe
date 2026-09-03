import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ReportsClient from './ReportsClient';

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

  // Fetch all orders with item & payment details for client-side time-filtering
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
    .eq('cafe_id', cafeId)
    .order('created_at', { ascending: false });

  return <ReportsClient profile={profile} initialOrders={orders || []} />;
}
