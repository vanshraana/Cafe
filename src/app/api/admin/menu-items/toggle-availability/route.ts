import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const ToggleSchema = z.object({
  id: z.string().uuid(),
  is_available: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = ToggleSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ success: false, error: 'Invalid parameters' }, { status: 400 });
    }

    const { id, is_available } = validation.data;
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

    const { error } = await supabase
      .from('menu_items')
      .update({ is_available })
      .eq('id', id)
      .eq('cafe_id', profile.cafe_id);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id, is_available });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
