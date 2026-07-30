'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1B1B1B] flex flex-col justify-center items-center px-6 py-12 font-body selection:bg-[#3E6653] selection:text-white">
      <div 
        className={`max-w-md w-full text-center space-y-8 transition-all duration-1000 ease-out ${
          mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
        }`}
      >
        {/* Iconic Indicator */}
        <div className="mx-auto h-24 w-24 rounded-full bg-[#264e3d]/5 border border-[#264e3d]/10 flex items-center justify-center text-[#264e3d]/60 animate-pulse">
          <HelpCircle className="h-12 w-12" />
        </div>

        {/* Messaging */}
        <div className="space-y-4">
          <span className="font-label text-xs uppercase tracking-[0.4em] text-[#264e3d] font-bold block">
            Error 404
          </span>
          <h1 className="font-display text-4xl sm:text-5xl leading-tight font-normal text-primary">
            Piece Not Found
          </h1>
          <p className="font-body text-sm text-secondary font-light max-w-sm mx-auto leading-relaxed">
            The vintage drop or product you are looking for has been archived, moved, or never existed in our collection.
          </p>
        </div>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <Button asChild className="rounded-full bg-primary hover:bg-[#264e3d] text-white px-8 py-6 text-xs uppercase tracking-widest font-bold shadow-lg shadow-[#264e3d]/10 w-full sm:w-auto">
            <Link href="/products" className="flex items-center justify-center gap-2">
              <ShoppingBag className="h-4 w-4" /> Browse Apparel
            </Link>
          </Button>

          <Button asChild variant="outline" className="rounded-full border-primary/20 text-secondary hover:text-primary hover:bg-primary/5 px-8 py-6 text-xs uppercase tracking-widest font-bold w-full sm:w-auto bg-transparent">
            <Link href="/" className="flex items-center justify-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
          </Button>
        </div>

        {/* Footer philosophy */}
        <p className="font-label text-[9px] uppercase tracking-widest text-[#5e5e5e]/40 pt-12">
          Curating quality, verifying authenticity.
        </p>
      </div>
    </div>
  );
}
