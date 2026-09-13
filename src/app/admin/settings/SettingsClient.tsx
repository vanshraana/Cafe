'use client';

import React, { useState } from 'react';
import { Cafe, Profile } from '@/types/database';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Settings, Building, MapPin, Phone, Percent, DollarSign, Save, Loader2, CheckCircle2, Star, Link as LinkIcon, Sparkles } from 'lucide-react';

interface SettingsClientProps {
  cafe: Cafe;
  profile: Profile;
}

export default function SettingsClient({ cafe: initialCafe, profile }: SettingsClientProps) {
  const [cafe, setCafe] = useState<Cafe>(initialCafe);
  const [name, setName] = useState(cafe.name);
  const [address, setAddress] = useState(cafe.address || '');
  const [phone, setPhone] = useState(cafe.phone || '');
  const [taxRate, setTaxRate] = useState(cafe.tax_rate);
  const [currencySymbol, setCurrencySymbol] = useState(cafe.currency_symbol);
  const [isOrderingEnabled, setIsOrderingEnabled] = useState(cafe.is_ordering_enabled);
  const [googleReviewUrl, setGoogleReviewUrl] = useState(cafe.google_review_url || '');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          address,
          phone,
          tax_rate: Number(taxRate),
          currency_symbol: currencySymbol,
          is_ordering_enabled: isOrderingEnabled,
          google_review_url: googleReviewUrl,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCafe(data.cafe);
        setSuccessMsg('Café settings updated successfully!');
      } else {
        setErrorMsg(data.error || 'Failed to update settings');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col lg:flex-row">
      <AdminSidebar
        cafeName={cafe.name}
        userRole={profile.role}
        userName={profile.full_name || undefined}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pt-20 lg:pt-8 overflow-y-auto w-full max-w-4xl min-w-0">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#2C221E] flex items-center gap-2">
              <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-[#4A2E19]" />
              <span>Café Profile & Settings</span>
            </h1>
            <p className="text-xs text-[#6E5D53] mt-1">
              Configure café branding, GST tax rate, Google Review link, and live ordering status
            </p>
          </div>
        </div>

        {/* Success / Error Banners */}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Settings Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-[#E6DEC6] shadow-2xs space-y-6 text-xs">
          <div className="space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53] border-b border-[#E6DEC6]/60 pb-2">
              Branding & Information
            </h2>

            <div>
              <label className="block font-bold text-[#4A2E19] mb-1">
                Café Name
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#4A2E19] mb-1">
                Physical Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 131, Model Town, Sonipat, Haryana"
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#4A2E19] mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 81999 88868"
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* Google Review & StampLoyal AI Integration */}
          <div className="space-y-4 pt-4 border-t border-[#E6DEC6]/60">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53] border-b border-[#E6DEC6]/60 pb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Google Review & StampLoyal AI Link</span>
              </span>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" /> AI Review Enabled
              </span>
            </h2>

            <div>
              <label className="block font-bold text-[#4A2E19] mb-1">
                Google Review / StampLoyal Target Link
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                <input
                  type="url"
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="e.g. https://g.page/r/thehouseofoldmates/review or https://stamployal.com/review"
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                />
              </div>
              <p className="text-[11px] text-[#6E5D53] mt-1.5 leading-relaxed">
                When an order reaches <strong className="text-[#2C1A14]">SERVED</strong> status, a prominent review prompt card will appear on the customer's tracking screen linking to this URL (e.g. your StampLoyal AI review generator or Google Business page).
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#E6DEC6]/60">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53] border-b border-[#E6DEC6]/60 pb-2">
              Financial & Tax Configuration
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-[#4A2E19] mb-1">
                  Tax / GST Rate (%)
                </label>
                <div className="relative">
                  <Percent className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                  <input
                    type="number"
                    step="0.01"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#4A2E19] mb-1">
                  Currency Symbol
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-[#9E8C82] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                    placeholder="₹"
                    className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6DEC6] rounded-xl text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#E6DEC6]/60">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6E5D53] border-b border-[#E6DEC6]/60 pb-2">
              Operational Master Switch
            </h2>

            <div className="flex items-center justify-between p-4 bg-[#FAF8F5] border border-[#E6DEC6] rounded-2xl">
              <div>
                <p className="font-extrabold text-[#2C221E]">Enable Customer Ordering</p>
                <p className="text-[11px] text-[#6E5D53] mt-0.5">
                  When toggled off, customers scanning QR codes will see an ordering suspended message.
                </p>
              </div>

              <input
                type="checkbox"
                checked={isOrderingEnabled}
                onChange={(e) => setIsOrderingEnabled(e.target.checked)}
                className="w-5 h-5 text-[#4A2E19] rounded-md cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6DEC6] flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-[#4A2E19] text-[#FDFBF7] hover:bg-[#382212] font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
