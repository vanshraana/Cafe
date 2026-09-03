'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cafe, CafeTable, Category, MenuItem } from '@/types/database';
import { useCart } from '@/context/CartContext';
import CafeHeader, { SortOption } from '@/components/customer/CafeHeader';
import MenuItemCard from '@/components/customer/MenuItemCard';
import ProductCustomizerModal from '@/components/customer/ProductCustomizerModal';
import CartBar from '@/components/customer/CartBar';
import { Sparkles, UtensilsCrossed, ArrowRight } from 'lucide-react';

interface CustomerMenuClientProps {
  cafe: Cafe;
  table: CafeTable;
  tableToken: string;
  categories: Category[];
  menuItems: MenuItem[];
}

export default function CustomerMenuClient({
  cafe,
  table,
  tableToken,
  categories,
  menuItems,
}: CustomerMenuClientProps) {
  const { setTableContext, lastOrderToken } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('DEFAULT');
  const [activeCustomizingItem, setActiveCustomizingItem] = useState<MenuItem | null>(null);

  // Sync table context in CartContext
  useEffect(() => {
    setTableContext(
      tableToken,
      cafe.id,
      table.table_number,
      cafe.name,
      Number(cafe.tax_rate),
      cafe.currency_symbol || '₹'
    );
  }, [tableToken, cafe, table, setTableContext]);

  const bestsellers = menuItems.filter((item) => item.is_bestseller);

  // Filter items based on category selection and search query
  const filteredItems = menuItems.filter((item) => {
    // 1. Category Filter
    if (selectedCategoryId === 'bestsellers') {
      if (!item.is_bestseller) return false;
    } else if (selectedCategoryId !== null) {
      if (item.category_id !== selectedCategoryId) return false;
    }

    // 2. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description?.toLowerCase().includes(q) || false;
      return matchName || matchDesc;
    }

    return true;
  });

  // Sort items according to active sort option
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'PRICE_LOW_HIGH') {
      return Number(a.price) - Number(b.price);
    }
    if (sortBy === 'PRICE_HIGH_LOW') {
      return Number(b.price) - Number(a.price);
    }
    if (sortBy === 'NAME_AZ') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'POPULAR') {
      if (a.is_bestseller && !b.is_bestseller) return -1;
      if (!a.is_bestseller && b.is_bestseller) return 1;
      return 0;
    }
    return 0;
  });

  // Group items by category if no specific category, search, or sorting active
  const shouldGroupByCategory = selectedCategoryId === null && !searchQuery.trim() && sortBy === 'DEFAULT';

  return (
    <div className="min-h-screen bg-[#0B0A0A] text-[#EAE6E1] pb-24">
      {/* Active Order Persistent Notification Banner */}
      {lastOrderToken && (
        <div className="bg-[#181615] border-b border-[#23201D] px-4 py-2.5 text-center text-xs font-extrabold flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span className="text-[#A89F91]">Active order in progress!</span>
          <Link
            href={`/order/${lastOrderToken}`}
            className="text-[#D8C3A5] font-black underline flex items-center gap-1 hover:text-white transition-colors"
          >
            <span>Track Order Status</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D8C3A5]" />
          </Link>
        </div>
      )}

      {/* Integrated Header, Search & Sort Bar */}
      <CafeHeader
        cafe={cafe}
        table={table}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        bestsellerCount={bestsellers.length}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-8">
        {/* Empty Search / Filter State */}
        {sortedItems.length === 0 ? (
          <div className="bg-[#161413] p-8 rounded-3xl border border-[#2A2624] text-center space-y-3 shadow-md my-8">
            <div className="w-12 h-12 rounded-2xl bg-[#1F1D1C] border border-[#2E2A28] flex items-center justify-center text-[#D8C3A5] mx-auto">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-white">No items found</h3>
            <p className="text-xs text-[#A89F91]">
              {searchQuery
                ? `No menu items matching "${searchQuery}"`
                : 'There are currently no active items in this category.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-bold text-[#D8C3A5] hover:underline"
              >
                Clear Search Filter
              </button>
            )}
          </div>
        ) : shouldGroupByCategory ? (
          /* Render Items Grouped by Category */
          <div className="space-y-10">
            {categories.map((category) => {
              const catItems = sortedItems.filter((i) => i.category_id === category.id);
              if (catItems.length === 0) return null;

              return (
                <section key={category.id} className="space-y-4">
                  <div className="border-b border-[#23201D] pb-2 flex items-baseline justify-between">
                    <div>
                      <h2 className="text-xl font-black text-white tracking-tight">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="text-xs text-[#A89F91] mt-0.5">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-[#D8C3A5]">
                      {catItems.length} {catItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {catItems.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        onOpenCustomizer={(selectedItem) =>
                          setActiveCustomizingItem(selectedItem)
                        }
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          /* Render Filtered & Sorted Flat Grid */
          <div className="space-y-4">
            <div className="border-b border-[#23201D] pb-2 flex items-center justify-between">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                {selectedCategoryId === 'bestsellers' ? (
                  <>
                    <Sparkles className="w-5 h-5 text-[#D8C3A5]" />
                    <span>Popular Bestsellers</span>
                  </>
                ) : (
                  <span>
                    {categories.find((c) => c.id === selectedCategoryId)?.name ||
                      (sortBy !== 'DEFAULT' ? `Sorted Menu (${sortedItems.length})` : 'Search Results')}
                  </span>
                )}
              </h2>
              <span className="text-xs font-semibold text-[#D8C3A5]">
                {sortedItems.length} {sortedItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sortedItems.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onOpenCustomizer={(selectedItem) =>
                    setActiveCustomizingItem(selectedItem)
                  }
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Product Customizer Modal / Drawer */}
      <ProductCustomizerModal
        item={activeCustomizingItem}
        isOpen={!!activeCustomizingItem}
        onClose={() => setActiveCustomizingItem(null)}
      />

      {/* Bottom Sticky Cart Bar */}
      <CartBar />
    </div>
  );
}
