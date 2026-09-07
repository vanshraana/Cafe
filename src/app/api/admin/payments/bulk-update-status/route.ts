import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { PaymentStatus } from '@/types/database';
import { z } from 'zod';

const BulkUpdatePaymentStatusSchema = z.object({
  paymentIds: z.array(z.string().uuid()).min(1, 'At least one payment ID is required'),
  newStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const),
  transactionRef: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = BulkUpdatePaymentStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { paymentIds, newStatus, transactionRef } = validation.data;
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

    if (!profile || !profile.cafe_id) {
      return NextResponse.json({ success: false, error: 'Permission denied' }, { status: 403 });
    }

    const { data: updated, error } = await supabase
      .from('payments')
      .update({
        status: newStatus as PaymentStatus,
        transaction_ref: transactionRef || `counter_staff_${user.id.slice(0, 8)}`,
      })
      .in('id', paymentIds)
      .eq('cafe_id', profile.cafe_id)
      .select();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: updated?.length || 0, payments: updated });
  } catch (err) {
    console.error('Bulk payment status update error:', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
