import React from 'react';
import { Category } from '@/types/database';
import { Sparkles } from 'lucide-react';

interface CategoryNavProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  bestsellerCount: number;
}

export default function CategoryNav({
  categories,
  selectedCategoryId,
  onSelectCategory,
  bestsellerCount,
}: CategoryNavProps) {
  return (
    <nav className="sticky top-[118px] z-20 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#E6DEC6]/60 py-2.5 px-4 shadow-2xs">
      <div className="max-w-3xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
        {/* All Items Pill */}
        <button
          onClick={() => onSelectCategory(null)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 ${
            selectedCategoryId === null
              ? 'bg-[#4A2E19] text-[#FDFBF7] shadow-xs'
              : 'bg-white text-[#6E5D53] border border-[#E6DEC6] hover:bg-[#FAF8F5]'
          }`}
        >
          All Items
        </button>

        {/* Bestsellers Pill */}
        {bestsellerCount > 0 && (
          <button
            onClick={() => onSelectCategory('bestsellers')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 flex items-center gap-1.5 ${
              selectedCategoryId === 'bestsellers'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100/80'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Popular ({bestsellerCount})</span>
          </button>
        )}

        {/* Category List */}
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex-shrink-0 ${
                isSelected
                  ? 'bg-[#4A2E19] text-[#FDFBF7] shadow-xs'
                  : 'bg-white text-[#6E5D53] border border-[#E6DEC6] hover:bg-[#FAF8F5]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
