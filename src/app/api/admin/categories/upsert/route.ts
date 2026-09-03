import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const CategoryUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = CategoryUpsertSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: validation.error.flatten() },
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
        .from('categories')
        .update({
          name: payload.name,
          description: payload.description || null,
          display_order: payload.display_order,
          is_active: payload.is_active,
        })
        .eq('id', payload.id)
        .eq('cafe_id', profile.cafe_id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, category: updated });
    } else {
      // Insert
      const { data: inserted, error } = await supabase
        .from('categories')
        .insert({
          cafe_id: profile.cafe_id,
          name: payload.name,
          description: payload.description || null,
          display_order: payload.display_order,
          is_active: payload.is_active,
        })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, category: inserted });
    }
  } catch (err) {
    console.error('Category upsert error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
