'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Search, Sparkles, X, ArrowUpDown, Check } from 'lucide-react';
import { Cafe, CafeTable, Category } from '@/types/database';

export type SortOption = 'DEFAULT' | 'PRICE_LOW_HIGH' | 'PRICE_HIGH_LOW' | 'NAME_AZ' | 'POPULAR';

const SORT_OPTIONS: { id: SortOption; label: string; icon: string }[] = [
  { id: 'DEFAULT', label: 'Recommended (Default)', icon: '⚡' },
  { id: 'PRICE_LOW_HIGH', label: 'Price: Low to High', icon: '🏷️' },
  { id: 'PRICE_HIGH_LOW', label: 'Price: High to Low', icon: '💎' },
  { id: 'NAME_AZ', label: 'Name: A to Z', icon: '🔤' },
  { id: 'POPULAR', label: 'Bestsellers & Popular First', icon: '⭐' },
];

interface CafeHeaderProps {
  cafe: Cafe;
  table: CafeTable;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  bestsellerCount: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export default function CafeHeader({
  cafe,
  table,
  searchQuery,
  onSearchChange,
  categories,
  selectedCategoryId,
  onSelectCategory,
  bestsellerCount,
  sortBy,
  onSortChange,
}: CafeHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleCloseSearch = () => {
    onSearchChange('');
    setIsSearchOpen(false);
  };

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-[#0B0A0A] border-b border-[#23201D] sticky top-0 z-40 shadow-md text-white">
      <div className="max-w-3xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 space-y-2.5">
        {/* Top Info & Search Header */}
        {isSearchOpen ? (
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#D8C3A5]">
                <Search className="w-4 h-4 pointer-events-none" />
              </div>
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Alfredo pasta, frappe, momos..."
                className="w-full pl-10 pr-10 py-2 bg-[#181615] border border-[#D8C3A5]/60 rounded-xl text-xs text-white placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#D8C3A5] transition-all shadow-2xs font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs font-bold text-[#A89F91] hover:text-white cursor-pointer active:scale-95 touch-manipulation"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleCloseSearch}
              className="p-2 rounded-xl bg-[#181615] border border-[#23201D] text-[#A89F91] hover:text-white hover:bg-[#23201D] transition-all cursor-pointer flex-shrink-0 active:scale-95 touch-manipulation"
              title="Close Search"
            >
              <X className="w-4 h-4 pointer-events-none" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#000000] p-1 shadow-md flex-shrink-0 border border-[#D8C3A5]/40 flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/house-of-oldmates-logo.png"
                  alt="The House of Oldmates"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm sm:text-base font-black text-white tracking-tight truncate">
                    {cafe.name}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#181615] text-[#D8C3A5] border border-[#D8C3A5]/40 px-2 py-0.5 rounded-full flex-shrink-0">
                    <Sparkles className="w-3 h-3 text-[#D8C3A5]" /> Dine-in
                  </span>
                </div>
                <p className="hidden sm:flex text-xs text-[#A89F91] items-center gap-1 mt-0.5 line-clamp-1 font-medium">
                  <MapPin className="w-3 h-3 text-[#D8C3A5] flex-shrink-0" />
                  {cafe.address || '131, Model Town, Sonipat'}
                </p>
              </div>
            </div>

            {/* Right Action Icons: Search, Sort & Table Badge */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0 relative" ref={sortDropdownRef}>
              {/* Search Icon Button */}
              <button
                type="button"
                onClick={handleOpenSearch}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#181615] border border-[#23201D] text-[#D8C3A5] flex items-center justify-center hover:bg-[#D8C3A5] hover:text-[#0B0A0A] transition-all cursor-pointer shadow-2xs group flex-shrink-0 active:scale-95 touch-manipulation"
                title="Search Menu"
              >
                <Search className="w-4 h-4 group-hover:scale-110 transition-transform pointer-events-none" />
              </button>

              {/* Sort Icon Button */}
              <button
                type="button"
                onClick={() => setIsSortOpen(!isSortOpen)}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center transition-all cursor-pointer shadow-2xs relative flex-shrink-0 active:scale-95 touch-manipulation ${
                  sortBy !== 'DEFAULT'
                    ? 'bg-[#D8C3A5] text-[#0B0A0A] border-[#D8C3A5]'
                    : 'bg-[#181615] border-[#23201D] text-[#D8C3A5] hover:bg-[#23201D]'
                }`}
                title="Sort Menu Items"
              >
                <ArrowUpDown className="w-4 h-4 pointer-events-none" />
                {sortBy !== 'DEFAULT' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-[#0B0A0A]" />
                )}
              </button>

              {/* Sort Dropdown Menu */}
              {isSortOpen && (
                <div className="absolute top-11 right-0 z-50 w-60 sm:w-64 bg-[#181615] border border-[#23201D] rounded-2xl shadow-2xl p-2 space-y-1 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 border-b border-[#23201D] font-extrabold text-[#A89F91] uppercase tracking-wider text-[10px]">
                    Sort Menu By
                  </div>

                  {SORT_OPTIONS.map((option) => {
                    const isSelected = sortBy === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          onSortChange(option.id);
                          setIsSortOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-bold transition-all cursor-pointer active:scale-95 touch-manipulation ${
                          isSelected
                            ? 'bg-[#23201D] text-[#D8C3A5] border border-[#D8C3A5]/40'
                            : 'text-white hover:bg-[#23201D]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{option.icon}</span>
                          <span>{option.label}</span>
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#D8C3A5]" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Compact Table Badge */}
              <div className="bg-[#D8C3A5] text-[#0B0A0A] px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl border border-[#D8C3A5] shadow-xs text-center flex-shrink-0">
                <span className="text-[9px] uppercase font-black tracking-widest text-[#2C1A14] block leading-none sm:hidden">
                  TBL
                </span>
                <span className="text-[9px] uppercase font-black tracking-widest text-[#2C1A14] hidden sm:block leading-none">
                  Table
                </span>
                <span className="text-xs sm:text-sm font-black leading-tight">
                  {table.table_number}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Seamless Category Navigation Bar */}
        <nav className="pt-0.5 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth touch-pan-x">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 touch-manipulation ${
              selectedCategoryId === null
                ? 'bg-[#D8C3A5] text-[#0B0A0A] shadow-md'
                : 'bg-[#181615] text-[#A89F91] border border-[#23201D] hover:bg-[#23201D] hover:text-white'
            }`}
          >
            All Items
          </button>

          {bestsellerCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectCategory('bestsellers')}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 flex items-center gap-1.5 active:scale-95 touch-manipulation ${
                selectedCategoryId === 'bestsellers'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-[#181615] text-[#D8C3A5] border border-[#D8C3A5]/40 hover:bg-[#23201D]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D8C3A5] pointer-events-none" />
              <span>Popular ({bestsellerCount})</span>
            </button>
          )}

          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 touch-manipulation ${
                  isSelected
                    ? 'bg-[#D8C3A5] text-[#0B0A0A] shadow-md'
                    : 'bg-[#181615] text-[#A89F91] border border-[#23201D] hover:bg-[#23201D] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
