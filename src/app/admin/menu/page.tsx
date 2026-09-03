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

  // Fetch categories & menu items concurrently using Promise.all for maximum speed
  const [{ data: categories }, { data: menuItems }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('cafe_id', profile.cafe_id)
      .order('display_order', { ascending: true }),
    supabase
      .from('menu_items')
      .select(`
        *,
        options:menu_item_options(
          *,
          values:menu_item_option_values(*)
        )
      `)
      .eq('cafe_id', profile.cafe_id)
      .order('display_order', { ascending: true }),
  ]);

  return (
    <MenuManagementClient
      initialMenuItems={menuItems || []}
      categories={categories || []}
      profile={profile}
    />
  );
}
