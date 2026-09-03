import React from 'react';
import { createClient } from '@/lib/supabase/server';
import GuestMenuClient from './GuestMenuClient';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default async function GuestMenuPage() {
  const supabase = await createClient();

  // 1. Fetch default active Cafe
  const { data: cafe } = await supabase
    .from('cafes')
    .select('*')
    .limit(1)
    .single();

  if (!cafe) {
    return (
      <div className="min-h-screen bg-[#0B0A0A] text-[#FAF7F2] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-[#161413] p-8 rounded-3xl border border-[#2A2624] space-y-4">
          <AlertCircle className="w-8 h-8 text-[#D8C3A5] mx-auto" />
          <h1 className="text-2xl font-black text-white">Café Unavailable</h1>
          <p className="text-sm text-[#A89F91]">
            Café details are currently unavailable. Please try again later.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#D8C3A5] text-black font-extrabold text-xs"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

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
    <GuestMenuClient
      cafe={cafe}
      categories={categories || []}
      menuItems={menuItems || []}
    />
  );
}
