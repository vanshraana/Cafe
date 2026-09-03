import React from 'react';
import { createClient } from '@/lib/supabase/server';
import OrderTrackingClient from './OrderTrackingClient';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{
    orderToken: string;
  }>;
}

export default async function OrderTrackingPage({ params }: PageProps) {
  const { orderToken } = await params;
  const supabase = await createClient();

  // Fetch Order using secure access token
  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      cafe:cafes(*),
      table:tables(*),
      items:order_items(
        *,
        options:order_item_options(*)
      ),
      payments(*)
    `)
    .eq('order_access_token', orderToken)
    .single();

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 text-center text-[#2C221E]">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E6DEC6] shadow-md space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-100 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#2C221E]">Order Not Found</h1>
          <p className="text-sm text-[#6E5D53]">
            We could not find an order matching this reference link. Please check your link or scan your table QR code again.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#4A2E19] text-white font-bold text-xs shadow-sm hover:bg-[#382212]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <OrderTrackingClient initialOrder={order} orderToken={orderToken} />;
}
