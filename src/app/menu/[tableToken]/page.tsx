import React from 'react';
import { createClient } from '@/lib/supabase/server';
import CustomerMenuClient from './CustomerMenuClient';
import { Coffee, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{
    tableToken: string;
  }>;
}

export default async function CustomerMenuPage({ params }: PageProps) {
  const { tableToken } = await params;
  const supabase = await createClient();

  // 1. Fetch Table & Cafe info
  const { data: table, error: tableError } = await supabase
    .from('tables')
    .select('*, cafe:cafes(*)')
    .eq('qr_token', tableToken)
    .eq('is_active', true)
    .single();

  if (tableError || !table || !table.cafe || !table.cafe.is_ordering_enabled) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 text-center text-[#2C221E]">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E6DEC6] shadow-md space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#2C221E]">
            Table QR Not Active
          </h1>
          <p className="text-sm text-[#6E5D53]">
            Sorry, this table QR code is invalid or ordering is currently disabled for this café. Please ask café staff for assistance.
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

  const cafe = table.cafe;

  // 2. Fetch Active Categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('cafe_id', cafe.id)
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  // 3. Fetch Active Menu Items with Option Groups & Values
  const { data: menuItems } = await supabase
    .from('menu_items')
    .select(`
      *,
      options:menu_item_options(
        *,
        values:menu_item_option_values(*)
      )
    `)
    .eq('cafe_id', cafe.id)
    .eq('is_available', true)
    .order('display_order', { ascending: true });

  return (
    <CustomerMenuClient
      cafe={cafe}
      table={table}
      tableToken={tableToken}
      categories={categories || []}
      menuItems={menuItems || []}
    />
  );
}
