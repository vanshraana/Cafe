import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import CategoriesClient from './CategoriesClient';

export default async function AdminCategoriesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/categories');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('cafe_id', profile.cafe_id)
    .order('display_order', { ascending: true });

  return <CategoriesClient initialCategories={categories || []} profile={profile} />;
}
