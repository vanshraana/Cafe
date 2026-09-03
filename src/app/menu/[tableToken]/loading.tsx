import React from 'react';

export default function CustomerMenuLoading() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] pb-24">
      {/* Header Skeleton */}
      <div className="bg-white border-b border-[#E6DEC6]/80 p-4 space-y-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E6DEC6]/50 animate-pulse" />
            <div className="space-y-1.5">
              <div className="w-32 h-5 rounded-md bg-[#E6DEC6]/50 animate-pulse" />
              <div className="w-48 h-3 rounded-md bg-[#E6DEC6]/30 animate-pulse" />
            </div>
          </div>
          <div className="w-16 h-10 rounded-xl bg-[#E6DEC6]/50 animate-pulse" />
        </div>
      </div>

      {/* Nav Skeleton */}
      <div className="border-b border-[#E6DEC6]/60 p-3 bg-white">
        <div className="max-w-3xl mx-auto flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-20 h-7 rounded-full bg-[#E6DEC6]/40 animate-pulse" />
          ))}
        </div>
      </div>

      {/* Grid Skeleton */}
      <main className="max-w-3xl mx-auto p-4 space-y-6">
        <div className="w-36 h-6 rounded-md bg-[#E6DEC6]/50 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 4, 5].map((i) => (
            <div key={i} className="bg-white p-4 rounded-2xl border border-[#E6DEC6]/60 space-y-3">
              <div className="flex justify-between">
                <div className="w-16 h-4 rounded bg-[#E6DEC6]/40 animate-pulse" />
                <div className="w-12 h-4 rounded bg-[#E6DEC6]/40 animate-pulse" />
              </div>
              <div className="w-40 h-5 rounded bg-[#E6DEC6]/50 animate-pulse" />
              <div className="w-full h-8 rounded bg-[#E6DEC6]/20 animate-pulse" />
              <div className="pt-3 border-t border-[#E6DEC6]/40 flex justify-between">
                <div className="w-16 h-6 rounded bg-[#E6DEC6]/50 animate-pulse" />
                <div className="w-16 h-8 rounded-xl bg-[#E6DEC6]/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
