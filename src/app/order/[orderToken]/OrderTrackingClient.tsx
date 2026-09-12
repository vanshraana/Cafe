'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Order, OrderStatus } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import {
  CheckCircle2,
  Clock,
  Utensils,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Volume2,
  VolumeX,
  BellRing,
  Flame,
  Star,
  ExternalLink,
} from 'lucide-react';

interface OrderTrackingClientProps {
  initialOrder: Order;
  orderToken: string;
}

const STATUS_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  {
    status: 'PENDING',
    label: 'Order Placed',
    description: 'Received by kitchen',
  },
  {
    status: 'CONFIRMED',
    label: 'Confirmed',
    description: 'Accepted by chef',
  },
  {
    status: 'PREPARING',
    label: 'Preparing',
    description: 'Chef is crafting your order',
  },
  {
    status: 'READY',
    label: 'Ready to Serve',
    description: 'On its way to your table',
  },
  {
    status: 'SERVED',
    label: 'Served',
    description: 'Enjoy your meal!',
  },
];

export default function OrderTrackingClient({ initialOrder }: OrderTrackingClientProps) {
  const [order, setOrder] = useState<Order>(initialOrder);
  const [isLiveConnected, setIsLiveConnected] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const previousStatusRef = useRef<OrderStatus>(initialOrder.status);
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

  // Web Audio API Chime generator with auto-resume for mobile browsers
  const playStatusSound = async (status: OrderStatus) => {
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

      if (status === 'CONFIRMED') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
      } else if (status === 'PREPARING') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(659.25, now);
        osc.frequency.setValueAtTime(783.99, now + 0.15);
        gain.gain.setValueAtTime(0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (status === 'READY') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(freq, now + i * 0.12);
          gain.gain.setValueAtTime(0.6, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.4);
        });
      } else if (status === 'SERVED') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1174.66, now + 0.2);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      }
    } catch (err) {
      console.error('Customer sound error:', err);
    }
  };

  // Supabase Realtime Subscription for Customer Order Status
  useEffect(() => {
    const channel = supabase
      .channel(`customer_order_${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          const updated = payload.new as Partial<Order>;
          if (updated.status && updated.status !== previousStatusRef.current) {
            const newStat = updated.status as OrderStatus;
            previousStatusRef.current = newStat;

            setOrder((prev) => ({
              ...prev,
              status: newStat,
            }));

            // Play status sound notification on mobile device
            playStatusSound(newStat);

            // Set toast alert
            let msg = `Order Status Updated: ${newStat}`;
            if (newStat === 'CONFIRMED') msg = '✅ Kitchen confirmed your order!';
            if (newStat === 'PREPARING') msg = '🔥 Kitchen is now preparing your food!';
            if (newStat === 'READY') msg = '🎉 Your order is READY to serve!';
            if (newStat === 'SERVED') msg = '✨ Your order has been SERVED! Enjoy your meal!';

            setStatusToast(msg);
            setTimeout(() => setStatusToast(null), 7000);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsLiveConnected(true);
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setIsLiveConnected(false);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order.id, supabase, soundEnabled]);

  const cafe = order.cafe;
  const table = order.table;
  const currencySymbol = cafe?.currency_symbol || '₹';
  const reviewTargetUrl = cafe?.google_review_url || 'https://stamployal.com/review';
  const cafeFirstName = cafe?.name ? cafe.name.split(' ')[0] : 'The House of Oldmates';

  // Explicit helper to calculate exact step state: COMPLETED, ACTIVE, or MUTED
  const getStepState = (stepIdx: number, status: OrderStatus) => {
    if (status === 'CANCELLED') return 'MUTED';
    if (status === 'SERVED') return 'COMPLETED';

    if (status === 'PENDING') {
      if (stepIdx === 0) return 'COMPLETED';
      if (stepIdx === 1) return 'ACTIVE';
      return 'MUTED';
    }

    if (status === 'CONFIRMED') {
      if (stepIdx <= 1) return 'COMPLETED';
      if (stepIdx === 2) return 'ACTIVE';
      return 'MUTED';
    }

    if (status === 'PREPARING') {
      if (stepIdx <= 1) return 'COMPLETED'; // Placed & Confirmed are checked green!
      if (stepIdx === 2) return 'ACTIVE';    // Preparing is currently IN PROGRESS (pulsing)!
      return 'MUTED';
    }

    if (status === 'READY') {
      if (stepIdx <= 2) return 'COMPLETED'; // Placed, Confirmed & Preparing are checked green!
      if (stepIdx === 3) return 'ACTIVE';    // Ready to Serve is currently active (pulsing)!
      return 'MUTED';
    }

    return 'MUTED';
  };

  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C1A14] pb-24">
      {/* Status Realtime Toast Alert */}
      {statusToast && (
        <div className="bg-[#2C1A14] text-[#D4B896] px-4 py-3 text-center text-xs font-black flex items-center justify-center gap-2 animate-bounce shadow-md sticky top-0 z-40">
          <BellRing className="w-4 h-4 text-amber-400 animate-spin" />
          <span>{statusToast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-[#E6DEC6]/80 px-4 py-3 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1A120E] p-1 border border-[#D4B896]/50 shadow-xs flex-shrink-0 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/house-of-oldmates-logo.png"
                alt="The House of Oldmates"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-sm font-black text-[#2C1A14]">{cafe?.name || 'The House of Oldmates'}</h1>
              <p className="text-[10px] text-[#6E5D53] font-semibold">Table {table?.table_number}</p>
            </div>
          </div>

          <div className="text-right flex items-center gap-2">
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playStatusSound('READY');
              }}
              className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer border active:scale-95 touch-manipulation ${
                soundEnabled
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-gray-100 text-gray-600 border-gray-300'
              }`}
              title="Toggle Audio Notifications"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-700" />
              ) : (
                <VolumeX className="w-4 h-4 text-gray-500" />
              )}
            </button>

            <span className="text-xs font-black text-[#2C1A14] bg-[#FAF7F2] border border-[#E6DEC6] px-2.5 py-1 rounded-full">
              Order #{order.order_number}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* Status Confirmation Banner */}
        <div className="bg-white p-6 rounded-3xl border border-[#E6DEC6] shadow-sm text-center space-y-3">
          {isCancelled ? (
            <div className="w-14 h-14 rounded-2xl bg-red-100 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
          ) : order.status === 'SERVED' ? (
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          ) : order.status === 'PREPARING' ? (
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md animate-pulse">
              <Flame className="w-7 h-7" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#2C1A14] text-[#D4B896] flex items-center justify-center mx-auto shadow-md">
              <Utensils className="w-7 h-7" />
            </div>
          )}

          <div>
            <h2 className="text-2xl font-black text-[#2C1A14]">
              {isCancelled
                ? 'Order Cancelled'
                : order.status === 'SERVED'
                ? 'Order Served!'
                : order.status === 'READY'
                ? 'Order Ready to Serve!'
                : order.status === 'PREPARING'
                ? 'Chef is Preparing Your Food'
                : 'Order Confirmed!'}
            </h2>
            <p className="text-xs text-[#6E5D53] mt-1">
              {isCancelled
                ? 'Your order was cancelled by café staff.'
                : order.status === 'SERVED'
                ? 'Your items have been served at your table. We hope you enjoy your meal!'
                : order.status === 'READY'
                ? 'Your food is ready and being brought to your table.'
                : order.status === 'PREPARING'
                ? `${cafeFirstName} kitchen is preparing fresh ingredients for Table ${table?.table_number}`
                : `Order received for Table ${table?.table_number} • Est. 12-15 mins`}
            </p>
          </div>

          {!isCancelled && order.status !== 'SERVED' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-xs font-semibold text-amber-900">
              <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
              <span>Realtime sound updates active</span>
            </div>
          )}
        </div>

        {/* Live Status Timeline */}
        {!isCancelled && (
          <div className="bg-white p-6 rounded-3xl border border-[#E6DEC6]/80 shadow-2xs space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53]">
              Live Order Progress
            </h3>

            <div className="space-y-6 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#E6DEC6]/60">
              {STATUS_STEPS.map((step, idx) => {
                const stepState = getStepState(idx, order.status);
                const isCompleted = stepState === 'COMPLETED';
                const isActive = stepState === 'ACTIVE';

                return (
                  <div key={step.status} className="flex items-start gap-4 relative z-10">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isActive
                          ? 'bg-[#2C1A14] text-[#D4B896] ring-4 ring-[#2C1A14]/20 shadow-sm animate-pulse'
                          : 'bg-white border-2 border-[#E6DEC6] text-[#9E8C82]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>

                    <div className="flex-1 pt-0.5">
                      <p
                        className={`text-xs font-bold ${
                          isActive
                            ? 'text-[#2C1A14] text-sm font-extrabold'
                            : isCompleted
                            ? 'text-[#2C1A14]'
                            : 'text-[#9E8C82]'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[11px] text-[#6E5D53] mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Celebratory Google Review CTA Card (Positioned Under Live Order Progress) */}
        {order.status === 'SERVED' && (
          <div className="bg-gradient-to-br from-[#2C1A14] to-[#1A120E] text-white p-6 rounded-3xl border border-[#D4B896]/40 shadow-xl space-y-4 text-center animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Sparkles className="w-24 h-24 text-[#D4B896]" />
            </div>

            {/* Golden 5-Star Visual */}
            <div className="flex justify-center items-center gap-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-amber-400 text-amber-400 animate-pulse" />
              ))}
            </div>

            <div className="space-y-1.5 relative z-10">
              <h3 className="text-lg font-black text-white">How was your meal at {cafeFirstName}?</h3>
              <p className="text-xs text-[#D4B896] max-w-sm mx-auto leading-relaxed">
                Your feedback means the world to us! Tap below to write & post your review using our StampLoyal AI Review Assistant.
              </p>
            </div>

            <div className="pt-2 relative z-10">
              <a
                href={reviewTargetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D4B896] hover:bg-[#c4a682] text-[#1A120E] font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer group"
              >
                <Star className="w-4 h-4 fill-[#1A120E] text-[#1A120E]" />
                <span>Post Google Review (StampLoyal AI)</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#1A120E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          </div>
        )}

        {/* Order Items & Bill Recap */}
        <div className="bg-white p-5 rounded-3xl border border-[#E6DEC6]/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6DEC6]/60 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53]">
              Order Summary (#{order.order_number})
            </h3>
            <span className="text-xs font-bold text-[#2C1A14] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Table {table?.table_number}
            </span>
          </div>

          <div className="divide-y divide-[#E6DEC6]/40 text-xs text-[#6E5D53]">
            {order.items?.map((item) => (
              <div key={item.id} className="py-3 space-y-1">
                <div className="flex items-start justify-between">
                  <span className="font-bold text-[#2C1A14]">
                    {item.quantity} × {item.item_name}
                  </span>
                  <span className="font-black text-[#2C1A14]">
                    {currencySymbol}{Number(item.total_price).toFixed(2)}
                  </span>
                </div>

                {item.options && item.options.length > 0 && (
                  <div className="pl-4 text-[11px] text-[#6E5D53]">
                    {item.options.map((o) => (
                      <div key={o.id}>
                        {o.option_name}: {o.option_value_name}{' '}
                        {Number(o.price_modifier) > 0 && `(+${currencySymbol}${Number(o.price_modifier).toFixed(2)})`}
                      </div>
                    ))}
                  </div>
                )}

                {item.special_instructions && (
                  <p className="pl-4 text-[10px] text-[#6E5D53] italic">
                    Note: "{item.special_instructions}"
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E6DEC6] space-y-1 text-xs text-[#6E5D53]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-[#2C1A14]">
                {currencySymbol}{Number(order.subtotal).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Taxes & GST ({cafe?.tax_rate || 5}%)</span>
              <span className="font-bold text-[#2C1A14]">
                {currencySymbol}{Number(order.tax_amount).toFixed(2)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E6DEC6] flex justify-between text-sm font-black text-[#2C1A14]">
              <span>Total Amount</span>
              <span className="text-[#2C1A14]">
                {currencySymbol}{Number(order.total_amount).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button: Order More */}
        {table?.qr_token && (
          <div className="pt-2 text-center">
            <Link
              href={`/menu/${table.qr_token}`}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#2C1A14] text-[#D4B896] font-extrabold text-xs rounded-2xl shadow-sm hover:bg-[#1A120E] transition-all"
            >
              <Sparkles className="w-4 h-4 text-[#D4B896]" />
              <span>Order More Items for Table {table.table_number}</span>
              <ArrowRight className="w-4 h-4 text-[#D4B896]" />
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
