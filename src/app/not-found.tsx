import Link from 'next/link';
import { Coffee, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E6DEC6] shadow-md space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#4A2E19] text-[#FDFBF7] flex items-center justify-center mx-auto shadow-sm">
          <Coffee className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-[#2C221E]">404 • Page Not Found</h1>
        <p className="text-xs text-[#6E5D53]">
          Sorry, the page or menu link you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#4A2E19] text-white font-extrabold text-xs shadow-sm hover:bg-[#382212] transition-all"
          >
            <span>Return Home</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
