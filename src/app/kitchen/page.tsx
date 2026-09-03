import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import KitchenDashboardClient from './KitchenDashboardClient';

export default async function KitchenDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/kitchen');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active || !profile.cafe_id) {
    redirect('/login?error=unauthorized');
  }

  // Fetch all orders for this café sorted by created_at descending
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
    .eq('cafe_id', profile.cafe_id)
    .order('created_at', { ascending: false });

  return (
    <KitchenDashboardClient
      initialOrders={orders || []}
      profile={profile}
    />
  );
}
