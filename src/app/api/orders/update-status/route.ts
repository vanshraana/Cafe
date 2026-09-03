import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { OrderStatus } from '@/types/database';
import { z } from 'zod';

const UpdateStatusSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  newStatus: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'] as const),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = UpdateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { orderId, newStatus } = validation.data;
    const supabase = await createClient();

    // 1. Verify User Authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch User Profile & Role
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, role, cafe_id, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active) {
      return NextResponse.json({ success: false, error: 'Unauthorized staff profile' }, { status: 403 });
    }

    // 3. Fetch Order to verify Cafe ownership
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, cafe_id, status')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    if (order.cafe_id !== profile.cafe_id && profile.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Permission denied for this café' }, { status: 403 });
    }

    // 4. Update Order Status
    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: newStatus as OrderStatus })
      .eq('id', orderId);

    if (updateError) {
      console.error('Error updating order status:', updateError);
      return NextResponse.json({ success: false, error: 'Failed to update order status' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      orderId,
      newStatus,
    });
  } catch (err: unknown) {
    console.error('Update status API error:', err);
    return NextResponse.json({ success: false, error: 'Server error updating status' }, { status: 500 });
  }
}
