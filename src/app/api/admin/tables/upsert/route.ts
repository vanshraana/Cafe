import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import crypto from 'crypto';

const TableUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  table_number: z.string().min(1, 'Table number is required'),
  name: z.string().optional(),
  is_active: z.boolean().default(true),
  regenerate_token: z.boolean().optional(),
});

// Helper function to generate cryptographically secure 5-digit numerical token
function generateRandom5DigitToken(): string {
  const randomNum = crypto.randomInt(10000, 99999);
  return randomNum.toString();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = TableUpsertSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid table data', details: validation.error.flatten() },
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
      // Update existing table
      const updateData: Record<string, any> = {
        table_number: payload.table_number,
        name: payload.name || null,
        is_active: payload.is_active,
      };

      if (payload.regenerate_token) {
        updateData.qr_token = generateRandom5DigitToken();
      }

      const { data: updated, error } = await supabase
        .from('tables')
        .update(updateData)
        .eq('id', payload.id)
        .eq('cafe_id', profile.cafe_id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, table: updated });
    } else {
      // Create new table with random 5-digit token
      const qrToken = generateRandom5DigitToken();

      const { data: inserted, error } = await supabase
        .from('tables')
        .insert({
          cafe_id: profile.cafe_id,
          table_number: payload.table_number,
          name: payload.name || null,
          qr_token: qrToken,
          is_active: payload.is_active,
        })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, table: inserted });
    }
  } catch (err) {
    console.error('Table upsert error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
