'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderTree,
  QrCode,
  CreditCard,
  BarChart3,
  Users,
  Settings,
  Utensils,
  Loader2,
} from 'lucide-react';

interface AdminSidebarProps {
  cafeName?: string;
  userRole?: string;
  userName?: string;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/menu', label: 'Menu Management', icon: UtensilsCrossed },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/tables', label: 'Tables & QR', icon: QrCode },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/staff', label: 'Staff Roles', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar({
  cafeName = 'Oreos Café & Bistro',
  userRole = 'ADMIN',
  userName,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  // Clear pending state when path completes changing
  useEffect(() => {
    setPendingPath(null);
  }, [pathname]);

  return (
    <>
      {/* Top Loading Progress Line on Navigation Transition */}
      {pendingPath && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-[#D8C3A5] z-50 animate-pulse shadow-sm" />
      )}

      <aside className="w-64 bg-white border-r border-[#E6DEC6] min-h-screen flex flex-col justify-between p-4 flex-shrink-0 shadow-2xs">
        <div className="space-y-6">
          {/* Oreos Café & Bistro Official Logo & Header */}
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-11 h-11 rounded-2xl bg-[#1A120E] p-1 border border-[#D4B896]/50 shadow-xs flex-shrink-0 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/oreos-logo.png"
                alt="Oreos Café & Bistro"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#2C1A14] line-clamp-1">{cafeName}</h2>
              <p className="text-[10px] font-bold text-[#9E8C82] tracking-wider uppercase">Admin Portal</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(item.href));
              const isPending = pendingPath === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (pathname !== item.href) setPendingPath(item.href);
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                    isActive
                      ? 'bg-[#2C1A14] text-[#D4B896] shadow-2xs'
                      : 'text-[#6E5D53] hover:bg-[#FAF7F2] hover:text-[#2C1A14]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>

                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4B896]" />}
                </Link>
              );
            })}
          </nav>

          {/* Quick Link to Kitchen */}
          <div className="pt-4 border-t border-[#E6DEC6]/60 px-2">
            <Link
              href="/kitchen"
              onClick={() => setPendingPath('/kitchen')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E6DEC6] text-xs font-extrabold text-[#2C1A14] hover:bg-[#E6DEC6]/40 transition-all"
            >
              <span className="flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                <span>Kitchen Display</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </Link>
          </div>
        </div>

        {/* User Footer & Signout */}
        <div className="pt-4 border-t border-[#E6DEC6] px-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#2C1A14] line-clamp-1">
                {userName || 'Staff Member'}
              </p>
              <span className="inline-block text-[10px] font-black uppercase text-[#2C1A14] bg-amber-100 px-2 py-0.5 rounded-md mt-0.5">
                {userRole}
              </span>
            </div>
          </div>

          <LogoutButton className="w-full justify-center text-xs py-2.5" />
        </div>
      </aside>
    </>
  );
}
