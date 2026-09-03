import Link from 'next/link';
import { Coffee, Utensils, ShieldCheck, QrCode, ArrowRight } from 'lucide-react';

export default function RootHomePage() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col justify-between">
      {/* Header */}
      <header className="px-6 py-5 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#4A2E19] text-[#FDFBF7] flex items-center justify-center font-bold shadow-sm">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#2C221E]">
              Brew & Bean
            </h1>
            <p className="text-xs text-[#6E5D53]">QR Café Ordering System</p>
          </div>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#4A2E19] bg-white border border-[#E6DEC6] hover:bg-[#FAF8F5] transition-all shadow-sm"
        >
          <span>Staff Login</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 py-12 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6DEC6]/40 border border-[#E6DEC6] text-xs font-semibold text-[#4A2E19]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Supabase Backend Ready
        </div>

        <h2 className="text-4xl md:text-5xl font-black text-[#2C221E] tracking-tight leading-tight">
          Modern QR Café Experience
        </h2>
        <p className="text-base md:text-lg text-[#6E5D53] max-w-2xl mx-auto">
          Scan table QR codes, browse gourmet digital menus, place instant orders, and track preparation live from your browser.
        </p>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 text-left">
          {/* Customer Menu */}
          <Link
            href="/menu/tbl_token_01"
            className="group p-6 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-4 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#2C221E] mb-1">
                Table 01 Scan Demo
              </h3>
              <p className="text-xs text-[#6E5D53]">
                Simulate customer scanning Table 01 QR code to view interactive menu & place orders.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#4A2E19] group-hover:translate-x-1 transition-transform">
              <span>Try Customer Flow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Kitchen Display System */}
          <Link
            href="/kitchen"
            className="group p-6 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-4 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#2C221E] mb-1">
                Kitchen Display (KDS)
              </h3>
              <p className="text-xs text-[#6E5D53]">
                Realtime order board for chefs to prepare, manage and update live order preparation status.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#4A2E19] group-hover:translate-x-1 transition-transform">
              <span>Open Kitchen Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Admin Management */}
          <Link
            href="/admin"
            className="group p-6 bg-white border border-[#E6DEC6] hover:border-[#4A2E19] rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-[#E6DEC6] flex items-center justify-center text-[#4A2E19] mb-4 group-hover:bg-[#4A2E19] group-hover:text-white transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#2C221E] mb-1">
                Admin Portal
              </h3>
              <p className="text-xs text-[#6E5D53]">
                Full management dashboard for menu items, categories, QR tables, sales reports & staff roles.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#4A2E19] group-hover:translate-x-1 transition-transform">
              <span>Open Admin Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 border-t border-[#E6DEC6] text-center text-xs text-[#6E5D53]">
        QR Code Café Ordering System • Production Architecture powered by Next.js & Supabase
      </footer>
    </div>
  );
}
