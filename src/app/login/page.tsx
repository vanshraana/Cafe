'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '';
  const errorParam = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    errorParam === 'unauthorized'
      ? 'Your account is inactive or unauthorized.'
      : ''
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.error || 'Authentication failed. Please check credentials.');
        setLoading(false);
        return;
      }

      // Hard redirect to the target portal to ensure fresh SSR cookies
      const targetPath = redirectPath || data.redirectUrl || '/admin';
      window.location.href = targetPath;
    } catch (err: unknown) {
      console.error(err);
      setErrorMessage('Network connection error. Please try again.');
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-[#2C1A14]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Oreos Café & Bistro Official Logo */}
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-[#1A120E] p-2 shadow-xl border border-[#D4B896]/50 mb-4 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/oreos-logo.png"
            alt="Oreos Café & Bistro Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <h2 className="text-3xl font-black text-[#2C1A14] tracking-tight">
          Oreos Staff Portal
        </h2>
        <p className="mt-1.5 text-xs text-[#6E5D53] font-semibold">
          Oreos Café & Bistro • 131, Model Town, Sonipat
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-sm border border-[#E6DEC6]/80 rounded-3xl sm:px-10">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold uppercase tracking-wider text-[#2C1A14] mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9E8C82]">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@brewandbean.com"
                  className="block w-full pl-11 pr-4 py-3 bg-[#FAF7F2] border border-[#E6DEC6] rounded-xl text-sm text-[#2C1A14] placeholder-[#9E8C82] focus:outline-none focus:ring-2 focus:ring-[#2C1A14] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-[#2C1A14] mb-2"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9E8C82]">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-4 py-3 bg-[#FAF7F2] border border-[#E6DEC6] rounded-xl text-sm text-[#2C1A14] placeholder-[#9E8C82] focus:outline-none focus:ring-2 focus:ring-[#2C1A14] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl text-sm font-extrabold text-[#D4B896] bg-[#2C1A14] hover:bg-[#1A120E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2C1A14] shadow-sm disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Oreos Portal</span>
                  <ArrowRight className="w-4 h-4 text-[#D4B896]" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-[#E6DEC6]">
            <p className="text-xs font-bold text-[#6E5D53] text-center mb-3">
              Demo Credentials (Click to Autofill)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin@brewandbean.com')}
                className="px-2 py-2 bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E6DEC6] rounded-lg text-xs font-bold text-[#2C1A14] transition-all text-center"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo('kitchen@brewandbean.com')}
                className="px-2 py-2 bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E6DEC6] rounded-lg text-xs font-bold text-[#2C1A14] transition-all text-center"
              >
                Kitchen
              </button>
              <button
                type="button"
                onClick={() => fillDemo('staff@brewandbean.com')}
                className="px-2 py-2 bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E6DEC6] rounded-lg text-xs font-bold text-[#2C1A14] transition-all text-center"
              >
                Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#2C1A14]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
