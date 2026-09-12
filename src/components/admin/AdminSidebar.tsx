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
  Menu,
  X,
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
  cafeName = 'The House of Oldmates',
  userRole = 'ADMIN',
  userName,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Clear pending state & close drawer when pathname changes
  useEffect(() => {
    setPendingPath(null);
    setIsOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Top Loading Progress Line on Navigation Transition */}
      {pendingPath && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-[#D8C3A5] z-50 animate-pulse shadow-sm" />
      )}

      {/* Mobile Top Header Bar (< lg) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-[#E6DEC6] px-4 flex items-center justify-between z-30 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1A120E] p-1 border border-[#D4B896]/50 shadow-xs flex-shrink-0 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/house-of-oldmates-logo.png"
              alt="The House of Oldmates"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h2 className="text-xs font-black text-[#2C1A14] line-clamp-1">{cafeName}</h2>
            <p className="text-[9px] font-bold text-[#9E8C82] tracking-wider uppercase">Admin Portal</p>
          </div>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl bg-[#FAF7F2] border border-[#E6DEC6] text-[#2C1A14] hover:bg-[#E6DEC6]/50 transition-all cursor-pointer active:scale-95 touch-manipulation"
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-xs transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-[#E6DEC6] flex flex-col justify-between p-4 shadow-2xl transition-transform duration-300 transform lg:static lg:translate-x-0 lg:w-64 lg:min-h-screen lg:shadow-2xs flex-shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          {/* Logo & Header */}
          <div className="flex items-center justify-between px-2 py-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#1A120E] p-1 border border-[#D4B896]/50 shadow-xs flex-shrink-0 flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/house-of-oldmates-logo.png"
                  alt="The House of Oldmates"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-sm font-black text-[#2C1A14] line-clamp-1">{cafeName}</h2>
                <p className="text-[10px] font-bold text-[#9E8C82] tracking-wider uppercase">Admin Portal</p>
              </div>
            </div>

            {/* Mobile Close Button inside Drawer */}
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#6E5D53] hover:bg-[#FAF7F2]"
            >
              <X className="w-5 h-5" />
            </button>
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
                    setIsOpen(false);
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
              onClick={() => {
                setIsOpen(false);
                setPendingPath('/kitchen');
              }}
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
