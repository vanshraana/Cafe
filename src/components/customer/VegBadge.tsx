import React from 'react';

export default function VegBadge({ isVeg, className = '' }: { isVeg: boolean; className?: string }) {
  if (isVeg) {
    return (
      <span
        title="Vegetarian"
        className={`inline-flex items-center justify-center w-4 h-4 border border-emerald-600 rounded-sm bg-white p-0.5 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-emerald-600" />
      </span>
    );
  }

  return (
    <span
      title="Non-Vegetarian"
      className={`inline-flex items-center justify-center w-4 h-4 border border-red-600 rounded-sm bg-white p-0.5 ${className}`}
    >
      <span className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-red-600" />
    </span>
  );
}
