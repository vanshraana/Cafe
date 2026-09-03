import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import MenuManagementClient from './MenuManagementClient';

export default async function AdminMenuPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin/menu');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, cafe:cafes(*)')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
    redirect('/kitchen');
  }

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('cafe_id', profile.cafe_id)
    .order('display_order', { ascending: true });

  // Fetch menu items with options
  const { data: menuItems } = await supabase
    .from('menu_items')
    .select(`
      *,
      options:menu_item_options(
        *,
        values:menu_item_option_values(*)
      )
    `)
    .eq('cafe_id', profile.cafe_id)
    .order('display_order', { ascending: true });

  return (
    <MenuManagementClient
      initialMenuItems={menuItems || []}
      categories={categories || []}
      profile={profile}
    />
  );
}
