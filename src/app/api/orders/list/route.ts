import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, cafe_id, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active || !profile.cafe_id) {
      return NextResponse.json({ success: false, error: 'Unauthorized profile' }, { status: 403 });
    }

    const { data: orders, error } = await supabase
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

    if (error) {
      return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
    }

    return NextResponse.json({ success: true, orders: orders || [] });
  } catch (err) {
    console.error('API List orders error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
