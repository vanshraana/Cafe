import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const DeleteMenuItemSchema = z.object({
  id: z.string().uuid('Invalid item ID'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = DeleteMenuItemSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid item ID', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, cafe_id')
      .eq('id', user.id)
      .single();

    if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER') || !profile.cafe_id) {
      return NextResponse.json({ success: false, error: 'Permission denied' }, { status: 403 });
    }

    const itemId = validation.data.id;

    // First delete options and option values if any exist
    const { data: options } = await supabase
      .from('menu_item_options')
      .select('id')
      .eq('menu_item_id', itemId);

    if (options && options.length > 0) {
      const optionIds = options.map((o) => o.id);
      await supabase.from('menu_item_option_values').delete().in('option_id', optionIds);
      await supabase.from('menu_item_options').delete().eq('menu_item_id', itemId);
    }

    // Delete the menu item
    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', itemId)
      .eq('cafe_id', profile.cafe_id);

    if (error) {
      console.error('Delete menu item error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Item deleted permanently' });
  } catch (err) {
    console.error('Delete menu item endpoint error:', err);
    return NextResponse.json(
      { success: false, error: 'Server error deleting menu item' },
      { status: 500 }
    );
  }
}
