import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import StaffClient from './StaffClient';

export default async function AdminStaffPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/staff');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  const { data: staffList } = await supabase
    .from('profiles')
    .select('*')
    .eq('cafe_id', profile.cafe_id)
    .order('created_at', { ascending: true });

  return <StaffClient staffList={staffList || []} profile={profile} />;
}
