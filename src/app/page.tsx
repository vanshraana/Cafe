'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  Utensils,
  MapPin,
  Clock,
  Sparkles,
  Search,
  ArrowRight,
  ShieldCheck,
  Flame,
  ChefHat,
  Phone,
  Navigation,
  HelpCircle,
  Coffee,
  Globe,
} from 'lucide-react';

export default function RootHomePage() {
  const [activeOrderToken, setActiveOrderToken] = useState<string | null>(null);
  const [phone, setPhone] = useState<string>('+91 81999 88868');

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('lastOrderToken');
      if (savedToken) {
        setActiveOrderToken(savedToken);
      }
    } catch (e) {
      console.error(e);
    }

    const fetchCafePhone = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('cafes')
          .select('phone')
          .limit(1)
          .single();
        if (data?.phone) {
          setPhone(data.phone);
        }
      } catch (err) {
        console.error('Failed to fetch cafe phone:', err);
      }
    };

    fetchCafePhone();
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0A0A] text-[#FAF7F2] flex flex-col justify-between selection:bg-[#D8C3A5] selection:text-[#0B0A0A]">
      {/* Top Header */}
      <header className="bg-[#161413]/90 border-b border-[#2A2624] px-6 py-4 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B0A0A] p-1 border border-[#D8C3A5]/40 shadow-xs flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/house-of-oldmates-logo.png"
                alt="The House of Oldmates Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-base font-black text-white tracking-wide leading-none">
                The House of Oldmates
              </div>
              <p className="text-[10px] text-[#A89F91] font-semibold mt-0.5">
                131, Model Town, Sonipat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeOrderToken && (
              <Link
                href={`/order/${activeOrderToken}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-extrabold text-xs animate-pulse hover:bg-amber-500/30 transition-all"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Track Active Order</span>
              </Link>
            )}

            <a
              href="https://houseof.oldmates.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#D8C3A5] hover:text-white bg-[#161413] border border-[#D8C3A5]/40 hover:border-[#D8C3A5] transition-all"
            >
              <Globe className="w-3.5 h-3.5 text-[#D8C3A5]" />
              <span>Visit Website</span>
            </a>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#A89F91] hover:text-white bg-[#161413] border border-[#2A2624] hover:border-[#D8C3A5]/50 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Staff Portal</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-12">
        {/* Active Order Banner if found */}
        {activeOrderToken && (
          <div className="bg-gradient-to-r from-amber-950/80 to-amber-900/40 border border-amber-500/30 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                <Flame className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">Your Order is in Progress</h3>
                <p className="text-xs text-amber-200/80">Track kitchen status in real-time</p>
              </div>
            </div>
            <Link
              href={`/order/${activeOrderToken}`}
              className="px-4 py-2 rounded-xl bg-amber-500 text-black font-black text-xs hover:bg-amber-400 transition-colors flex items-center gap-1 shadow-md whitespace-nowrap"
            >
              <span>View Tracking Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Hero Branding with Main H1 (Name + Logo) */}
        <div className="text-center space-y-6 max-w-3xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161413] border border-[#D8C3A5]/30 text-xs font-bold text-[#D8C3A5]">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Sonipat's Premier Gourmet Café & Bistro • Model Town</span>
          </div>

          {/* MAIN H1 WITH LOGO AND NAME */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 leading-tight">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-[#0B0A0A] p-2 border border-[#D8C3A5]/50 shadow-xl flex items-center justify-center overflow-hidden flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/house-of-oldmates-logo.png"
                alt="The House of Oldmates Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="bg-gradient-to-r from-white via-[#FAF7F2] to-[#D8C3A5] bg-clip-text text-transparent">
              The House of Oldmates
            </span>
          </h1>

          <p className="text-base sm:text-xl font-medium text-[#D8C3A5]">
            Artisanal Dining & Instant Table QR Ordering in Model Town, Sonipat
          </p>

          <p className="text-sm sm:text-base text-[#A89F91] max-w-2xl mx-auto leading-relaxed">
            Welcome to <strong className="text-white">The House of Oldmates</strong>. Indulge in handcrafted coffees, wood-fired pizzas, gourmet pastas, mocktails & decadent desserts. Scan your table QR code to place instant orders directly to our kitchen.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/menu"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#D8C3A5] hover:bg-[#c9b292] text-[#0B0A0A] font-black text-sm transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group cursor-pointer"
            >
              <Utensils className="w-4 h-4" />
              <span>Browse Digital Menu</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <a
              href="https://houseof.oldmates.in"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-[#161413] border border-[#D8C3A5]/40 hover:border-[#D8C3A5] text-[#D8C3A5] hover:text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4 text-[#D8C3A5]" />
              <span>Visit Website</span>
            </a>

            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-[#161413] border border-[#2A2624] hover:border-[#D8C3A5]/50 text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#D8C3A5]" />
              <span>Call {phone}</span>
            </a>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-6 bg-[#161413] border border-[#2A2624] rounded-3xl space-y-3 hover:border-[#D8C3A5]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#2A2624] text-[#D8C3A5] flex items-center justify-center">
              <ChefHat className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">Artisanal Menu</h2>
            <p className="text-xs text-[#A89F91] leading-relaxed">
              Handcrafted coffee, gourmet pastas, wood-fired pizzas, mocktails & decadent desserts prepared fresh daily in Model Town, Sonipat.
            </p>
          </div>

          <div className="p-6 bg-[#161413] border border-[#2A2624] rounded-3xl space-y-3 hover:border-[#D8C3A5]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#2A2624] text-[#D8C3A5] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">Instant Table Ordering</h2>
            <p className="text-xs text-[#A89F91] leading-relaxed">
              Scan your table QR code to order seamlessly without waiting for a waiter. Customize your dishes with 1-tap simplicity.
            </p>
          </div>

          <div className="p-6 bg-[#161413] border border-[#2A2624] rounded-3xl space-y-3 hover:border-[#D8C3A5]/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-[#2A2624] text-[#D8C3A5] flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">Live Kitchen Tracking</h2>
            <p className="text-xs text-[#A89F91] leading-relaxed">
              Track your food preparation step-by-step from confirmed to ready-to-serve with real-time status updates.
            </p>
          </div>
        </div>

        {/* Café Info & Location Card */}
        <div className="bg-[#161413] border border-[#2A2624] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#2A2624] pb-4 gap-3">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#D8C3A5]" />
                <span>Visit The House of Oldmates</span>
              </h2>
              <p className="text-xs text-[#A89F91] mt-0.5">Model Town, Sonipat, Haryana 131001</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Open Daily: 11:00 AM – 11:00 PM
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#A89F91]">
            <div className="space-y-1.5">
              <span className="font-extrabold text-white block text-sm">Location Address</span>
              <p>131, Model Town, Sonipat, Haryana 131001</p>
              <a
                href="https://maps.google.com/?q=The+House+of+Oldmates+Model+Town+Sonipat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#D8C3A5] font-bold hover:underline pt-1"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions on Google Maps</span>
              </a>
            </div>

            <div className="space-y-1.5">
              <span className="font-extrabold text-white block text-sm">Opening Hours</span>
              <p>Monday – Sunday: 11:00 AM – 11:00 PM</p>
              <p className="text-emerald-400 font-semibold">Kitchen closes at 10:30 PM</p>
            </div>

            <div className="space-y-1.5">
              <span className="font-extrabold text-white block text-sm">Reservations & Info</span>
              <p>Phone: <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-white underline">{phone}</a></p>
              <p>Website: <a href="https://houseof.oldmates.in" target="_blank" rel="noopener noreferrer" className="hover:text-white underline">houseof.oldmates.in</a></p>
            </div>
          </div>
        </div>

        {/* Local Q&A / FAQ Section for GEO & SXO */}
        <div className="bg-[#161413] border border-[#2A2624] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#2A2624] pb-4">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#D8C3A5]" />
              <span>Frequently Asked Questions — The House of Oldmates Sonipat</span>
            </h2>
            <p className="text-xs text-[#A89F91] mt-1">
              Everything you need to know about dining with us in Model Town, Sonipat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2 p-4 bg-[#0B0A0A] rounded-2xl border border-[#2A2624]">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D8C3A5]" />
                Where is The House of Oldmates located in Sonipat?
              </h3>
              <p className="text-[#A89F91] leading-relaxed">
                The House of Oldmates is located at 131, Model Town, Sonipat, Haryana 131001. It is easily accessible from Model Town Main Market with ample parking nearby.
              </p>
            </div>

            <div className="space-y-2 p-4 bg-[#0B0A0A] rounded-2xl border border-[#2A2624]">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D8C3A5]" />
                What are the operating hours of The House of Oldmates?
              </h3>
              <p className="text-[#A89F91] leading-relaxed">
                We are open 7 days a week from 11:00 AM to 11:00 PM IST. Last food orders are accepted until 10:30 PM.
              </p>
            </div>

            <div className="space-y-2 p-4 bg-[#0B0A0A] rounded-2xl border border-[#2A2624]">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D8C3A5]" />
                How does table QR ordering work at The House of Oldmates?
              </h3>
              <p className="text-[#A89F91] leading-relaxed">
                Simply scan the QR code placed on your dining table using your smartphone camera. You can browse our full digital menu, customize items, and place instant orders directly to the kitchen.
              </p>
            </div>

            <div className="space-y-2 p-4 bg-[#0B0A0A] rounded-2xl border border-[#2A2624]">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#D8C3A5]" />
                What food and drinks are served at The House of Oldmates?
              </h3>
              <p className="text-[#A89F91] leading-relaxed">
                We specialize in artisanal espresso coffees, cold brews, wood-fired pizzas, gourmet creamy pastas, mocktails, burgers, wraps, and specialty desserts.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#161413] border-t border-[#2A2624] px-6 py-6 text-center text-xs text-[#A89F91]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/house-of-oldmates-logo.png"
              alt="The House of Oldmates Logo"
              className="w-5 h-5 object-contain"
            />
            <span className="font-bold text-white">The House of Oldmates</span>
            <span>• 131, Model Town, Sonipat</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/menu" className="hover:text-white transition-colors">
              Menu
            </Link>
            <Link href="/login" className="hover:text-white transition-colors">
              Staff Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
