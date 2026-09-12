'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Order, OrderStatus, Profile } from '@/types/database';
import KitchenOrderCard from '@/components/kitchen/KitchenOrderCard';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import LogoutButton from '@/components/LogoutButton';
import { createClient } from '@/lib/supabase/client';
import { Utensils, RefreshCw, Flame, CheckCircle2, Clock, ExternalLink, BellRing, Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';

interface KitchenDashboardClientProps {
  initialOrders: Order[];
  profile: Profile;
}

export default function KitchenDashboardClient({
  initialOrders,
  profile,
}: KitchenDashboardClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activeTab, setActiveTab] = useState<'ALL' | 'NEW' | 'PREPARING' | 'READY' | 'SERVED'>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [realtimeNotification, setRealtimeNotification] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const supabase = createClient();

  // Auto-unlock Web Audio API Context on first tap/interaction on mobile browsers
  useEffect(() => {
    const unlockAudio = () => {
      try {
        if (!audioCtxRef.current) {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            audioCtxRef.current = new AudioCtx();
          }
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
      } catch (err) {
        console.error('Audio unlock error:', err);
      }
    };

    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  // Web Audio API Chime sound generator with auto-resume for mobile browsers
  const playOrderChime = async () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }

      const ctx = audioCtxRef.current;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const now = ctx.currentTime;

      // Bell Tone 1 (D5 - 587.33Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.5, now);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.6);

      // Bell Tone 2 (A5 - 880Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.18);
      gain2.gain.setValueAtTime(0.7, now + 0.18);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.18);
      osc2.stop(now + 1.2);
    } catch (err) {
      console.error('Audio chime playback error:', err);
    }
  };

  // Clock timer
  useEffect(() => {
    const updateClock = () => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Supabase Realtime Listener for Kitchen
  useEffect(() => {
    if (!profile.cafe_id) return;

    const channel = supabase
      .channel('kitchen_orders_channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
          filter: `cafe_id=eq.${profile.cafe_id}`,
        },
        async (payload) => {
          const newOrderPartial = payload.new as Order;
          setRealtimeNotification(`🔔 NEW ORDER #${newOrderPartial.order_number} RECEIVED!`);

          // Play loud notification sound
          playOrderChime();

          // Clear banner after 6 seconds
          setTimeout(() => setRealtimeNotification(null), 6000);

          // Fetch full nested order with items & options
          const { data: fullOrder } = await supabase
            .from('orders')
            .select(`
              *,
              cafe:cafes(*),
              table:tables(*),
              items:order_items(
                *,
                options:order_item_options(*)
              )
            `)
            .eq('id', newOrderPartial.id)
            .single();

          if (fullOrder) {
            setOrders((prev) => {
              if (prev.some((o) => o.id === fullOrder.id)) return prev;
              return [fullOrder, ...prev];
            });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `cafe_id=eq.${profile.cafe_id}`,
        },
        (payload) => {
          const updated = payload.new as Order;
          setOrders((prev) =>
            prev.map((o) => (o.id === updated.id ? { ...o, status: updated.status } : o))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile.cafe_id, supabase, soundEnabled]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/orders/list');
      if (res.ok) {
        const data = await res.json();
        if (data.orders) {
          setOrders(data.orders);
        }
      }
    } catch (err) {
      console.error('Failed to refresh orders:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    // Optimistic UI update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    try {
      const res = await fetch('/api/orders/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, newStatus }),
      });

      if (!res.ok) {
        const errData = await res.json();
        alert(`Error: ${errData.error || 'Failed to update status'}`);
        handleRefresh();
      }
    } catch (err) {
      console.error(err);
      handleRefresh();
    }
  };

  const pendingOrders = orders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED');
  const preparingOrders = orders.filter((o) => o.status === 'PREPARING');
  const readyOrders = orders.filter((o) => o.status === 'READY');
  const servedOrders = orders.filter((o) => o.status === 'SERVED');

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C1A14] flex flex-col">
      {/* Realtime Alert Banner */}
      {realtimeNotification && (
        <div className="bg-[#2C1A14] text-[#D4B896] px-4 py-3 text-center text-sm font-black flex items-center justify-center gap-2 animate-bounce shadow-md">
          <BellRing className="w-5 h-5 text-amber-400 animate-spin" />
          <span>{realtimeNotification}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-[#E6DEC6] px-6 py-4 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1A120E] p-1 border border-[#D4B896]/50 shadow-xs flex-shrink-0 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/house-of-oldmates-logo.png"
                alt="The House of Oldmates"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-[#2C1A14]">
                  {profile.cafe?.name || 'The House of Oldmates'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-700 text-white uppercase tracking-wider flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" /> Realtime Active
                </span>
              </div>
              <p className="text-xs text-[#6E5D53] font-semibold">
                Kitchen Display Board • {currentTime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playOrderChime();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer border active:scale-95 touch-manipulation ${
                soundEnabled
                  ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                  : 'bg-gray-100 text-gray-600 border-gray-300'
              }`}
              title="Toggle Kitchen Order Sound Notification"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-amber-700" />
                  <span>Sound ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-gray-500" />
                  <span>Muted</span>
                </>
              )}
            </button>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#2C1A14] bg-[#FAF7F2] border border-[#E6DEC6] hover:bg-[#E6DEC6]/50 transition-all cursor-pointer disabled:opacity-50 active:scale-95 touch-manipulation"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            {(profile.role === 'ADMIN' || profile.role === 'MANAGER') && (
              <Link
                href="/admin"
                className="text-xs font-bold text-[#2C1A14] hover:underline flex items-center gap-1"
              >
                Admin <ExternalLink className="w-3 h-3" />
              </Link>
            )}

            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="bg-white border-b border-[#E6DEC6]/60 px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap active:scale-95 touch-manipulation ${
              activeTab === 'ALL'
                ? 'bg-[#2C1A14] text-[#D4B896] shadow-xs'
                : 'bg-[#FAF7F2] text-[#6E5D53] border border-[#E6DEC6]'
            }`}
          >
            All Live ({pendingOrders.length + preparingOrders.length + readyOrders.length})
          </button>

          <button
            onClick={() => setActiveTab('NEW')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 active:scale-95 touch-manipulation ${
              activeTab === 'NEW'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>New ({pendingOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('PREPARING')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 active:scale-95 touch-manipulation ${
              activeTab === 'PREPARING'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 text-blue-900 border border-blue-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Preparing ({preparingOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('READY')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 active:scale-95 touch-manipulation ${
              activeTab === 'READY'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Ready ({readyOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('SERVED')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap active:scale-95 touch-manipulation ${
              activeTab === 'SERVED'
                ? 'bg-[#2C1A14] text-white shadow-xs'
                : 'bg-[#FAF7F2] text-[#6E5D53] border border-[#E6DEC6]'
            }`}
          >
            Served History ({servedOrders.length})
          </button>
        </div>
      </div>

      {/* Main Kanban Board Area */}
      <main className="max-w-7xl mx-auto p-6 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 items-start">
          {/* Column 1: NEW / PENDING */}
          {(activeTab === 'ALL' || activeTab === 'NEW') && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-100/70 border border-amber-300 rounded-2xl flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span>NEW ORDERS</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-700 text-white text-xs font-black">
                  {pendingOrders.length}
                </span>
              </div>

              {pendingOrders.length === 0 ? (
                <div className="p-8 text-center bg-white border border-dashed border-[#E6DEC6] rounded-2xl text-xs text-[#9E8C82]">
                  No new orders
                </div>
              ) : (
                pendingOrders.map((order) => (
                  <KitchenOrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onPrintReceipt={(o) => setPrintingOrder(o)}
                  />
                ))
              )}
            </div>
          )}

          {/* Column 2: PREPARING */}
          {(activeTab === 'ALL' || activeTab === 'PREPARING') && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-100/70 border border-blue-300 rounded-2xl flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-blue-950 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-blue-700" />
                  <span>IN PREPARATION</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-700 text-white text-xs font-black">
                  {preparingOrders.length}
                </span>
              </div>

              {preparingOrders.length === 0 ? (
                <div className="p-8 text-center bg-white border border-dashed border-[#E6DEC6] rounded-2xl text-xs text-[#9E8C82]">
                  No orders preparing
                </div>
              ) : (
                preparingOrders.map((order) => (
                  <KitchenOrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onPrintReceipt={(o) => setPrintingOrder(o)}
                  />
                ))
              )}
            </div>
          )}

          {/* Column 3: READY TO SERVE */}
          {(activeTab === 'ALL' || activeTab === 'READY') && (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-100/70 border border-emerald-300 rounded-2xl flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>READY TO SERVE</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-xs font-black">
                  {readyOrders.length}
                </span>
              </div>

              {readyOrders.length === 0 ? (
                <div className="p-8 text-center bg-white border border-dashed border-[#E6DEC6] rounded-2xl text-xs text-[#9E8C82]">
                  No ready orders
                </div>
              ) : (
                readyOrders.map((order) => (
                  <KitchenOrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onPrintReceipt={(o) => setPrintingOrder(o)}
                  />
                ))
              )}
            </div>
          )}

          {/* Column 4: SERVED (ARCHIVE) */}
          {(activeTab === 'ALL' || activeTab === 'SERVED') && (
            <div className="space-y-4">
              <div className="p-3 bg-[#FAF7F2] border border-[#E6DEC6] rounded-2xl flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#2C1A14] flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#2C1A14]" />
                  <span>RECENTLY SERVED</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2C1A14] text-[#D4B896] text-xs font-black">
                  {servedOrders.length}
                </span>
              </div>

              {servedOrders.length === 0 ? (
                <div className="p-8 text-center bg-[#FAF7F2] border border-dashed border-[#E6DEC6] rounded-2xl text-xs text-[#9E8C82]">
                  No served orders
                </div>
              ) : (
                servedOrders.slice(0, 5).map((order) => (
                  <KitchenOrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onPrintReceipt={(o) => setPrintingOrder(o)}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Thermal Receipt Print Modal */}
      <ThermalReceiptModal
        order={printingOrder}
        isOpen={!!printingOrder}
        onClose={() => setPrintingOrder(null)}
      />
    </div>
  );
}
