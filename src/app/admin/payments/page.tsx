import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import PaymentsClient from './PaymentsClient';

export default async function AdminPaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/payments');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  const { data: payments } = await supabase
    .from('payments')
    .select(`
      *,
      order:orders(
        *,
        cafe:cafes(*),
        table:tables(*),
        items:order_items(
          *,
          options:order_item_options(*)
        )
      )
    `)
    .eq('cafe_id', profile.cafe_id)
    .order('created_at', { ascending: false });

  return <PaymentsClient initialPayments={payments || []} profile={profile} />;
}
