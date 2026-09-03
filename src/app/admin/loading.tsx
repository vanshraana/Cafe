import React from 'react';

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex">
      {/* Sidebar Skeleton */}
      <aside className="w-64 bg-white border-r border-[#E6DEC6] min-h-screen flex flex-col justify-between p-4 flex-shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-11 h-11 rounded-2xl bg-[#1A120E]/10 animate-pulse" />
            <div className="space-y-1.5 flex-1">
              <div className="h-4 bg-gray-200 rounded-md w-3/4 animate-pulse" />
              <div className="h-3 bg-gray-100 rounded-md w-1/2 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-9 bg-gray-100 rounded-xl animate-pulse w-full" />
            ))}
          </div>
        </div>

        <div className="h-12 bg-gray-100 rounded-xl animate-pulse w-full" />
      </aside>

      {/* Main Content Area Skeleton */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto">
        {/* Top Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-7 bg-gray-200 rounded-lg w-64 animate-pulse" />
            <div className="h-4 bg-gray-100 rounded-md w-96 animate-pulse" />
          </div>
          <div className="h-10 bg-gray-200 rounded-xl w-32 animate-pulse" />
        </div>

        {/* Metric Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-[#E6DEC6] space-y-3">
              <div className="h-3 bg-gray-100 rounded-md w-1/2 animate-pulse" />
              <div className="h-8 bg-gray-200 rounded-lg w-3/4 animate-pulse" />
            </div>
          ))}
        </div>

        {/* Content Table / Cards Skeleton */}
        <div className="bg-white rounded-2xl border border-[#E6DEC6] p-6 space-y-4">
          <div className="h-5 bg-gray-200 rounded-md w-48 animate-pulse mb-4" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-50 rounded-xl border border-gray-100 animate-pulse w-full" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
