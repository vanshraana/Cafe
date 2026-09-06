import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const SettingsUpdateSchema = z.object({
  name: z.string().min(1, 'Café name is required'),
  address: z.string().optional(),
  phone: z.string().optional(),
  tax_rate: z.number().min(0),
  currency_symbol: z.string().default('₹'),
  is_ordering_enabled: z.boolean().default(true),
  google_review_url: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = SettingsUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ success: false, error: 'Invalid parameters' }, { status: 400 });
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

    const { data: updatedCafe, error } = await supabase
      .from('cafes')
      .update({
        name: payload.name,
        address: payload.address || null,
        phone: payload.phone || null,
        tax_rate: payload.tax_rate,
        currency_symbol: payload.currency_symbol,
        is_ordering_enabled: payload.is_ordering_enabled,
        google_review_url: payload.google_review_url || null,
      })
      .eq('id', profile.cafe_id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, cafe: updatedCafe });
  } catch (err) {
    console.error('Settings update error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
