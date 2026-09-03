import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import TablesClient from './TablesClient';

export default async function AdminTablesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/tables');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  const { data: tables } = await supabase
    .from('tables')
    .select('*')
    .eq('cafe_id', profile.cafe_id)
    .order('table_number', { ascending: true });

  return <TablesClient initialTables={tables || []} profile={profile} />;
}
