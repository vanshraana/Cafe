import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const MenuItemUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid('Category is required'),
  name: z.string().min(1, 'Item name is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  image_url: z.string().optional(),
  is_veg: z.boolean().default(true),
  is_bestseller: z.boolean().default(false),
  is_available: z.boolean().default(true),
  display_order: z.number().int().default(0),
  prep_time_minutes: z.number().int().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = MenuItemUpsertSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid item data', details: validation.error.flatten() },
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

    const payload = validation.data;

    if (payload.id) {
      // Update
      const { data: updated, error } = await supabase
        .from('menu_items')
        .update({
          category_id: payload.category_id,
          name: payload.name,
          description: payload.description || null,
          price: payload.price,
          image_url: payload.image_url || null,
          is_veg: payload.is_veg,
          is_bestseller: payload.is_bestseller,
          is_available: payload.is_available,
          display_order: payload.display_order,
          prep_time_minutes: payload.prep_time_minutes || null,
        })
        .eq('id', payload.id)
        .eq('cafe_id', profile.cafe_id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, item: updated });
    } else {
      // Insert
      const { data: inserted, error } = await supabase
        .from('menu_items')
        .insert({
          cafe_id: profile.cafe_id,
          category_id: payload.category_id,
          name: payload.name,
          description: payload.description || null,
          price: payload.price,
          image_url: payload.image_url || null,
          is_veg: payload.is_veg,
          is_bestseller: payload.is_bestseller,
          is_available: payload.is_available,
          display_order: payload.display_order,
          prep_time_minutes: payload.prep_time_minutes || null,
        })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, item: inserted });
    }
  } catch (err) {
    console.error('Menu item upsert error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
