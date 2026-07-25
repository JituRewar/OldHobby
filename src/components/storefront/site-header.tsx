'use client';

import Link from 'next/link';
import { IconsaxBag, IconsaxSparkles, IconsaxShieldCheck, IconsaxSync } from '@/components/ui/iconsax';
import { SVGatorSyncPulseRing } from '@/components/ui/animated-svg';
import { CartTrigger } from './cart-trigger';
import { useSyncStore } from '@/lib/store/sync-store';

export function SiteHeader() {
  const { isSyncing } = useSyncStore();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1e293b] bg-[#020617]/90 backdrop-blur-md font-satoshi">
      {/* Announcement Banner */}
      <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-600 text-white text-[11px] font-bold py-1.5 px-4 text-center tracking-wider uppercase flex items-center justify-center gap-2">
        <IconsaxSparkles size={14} className="animate-pulse" />
        <span>Free Inspected Shipping on All Vintage Gear · Authenticity Guaranteed</span>
        <div className="hidden sm:flex items-center gap-1 ml-3 pl-3 border-l border-white/20 text-sky-200">
          <SVGatorSyncPulseRing size={14} />
          <span>{isSyncing ? 'Syncing Everywhere...' : 'Live Sync Active'}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight text-white group focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg p-1"
          aria-label="OldHobby Storefront Home"
        >
          <div className="h-9 w-9 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:bg-sky-500 group-hover:text-slate-950 transition-all duration-200 shadow-token-1">
            <IconsaxBag size={20} />
          </div>
          <span>
            Old<span className="text-sky-400">Hobby</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-slate-400" aria-label="Main Navigation">
          <Link
            href="/products"
            className="hover:text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1"
          >
            Catalog & Shop
          </Link>
          <Link
            href="/products?category=vintage-cameras"
            className="hover:text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1"
          >
            Cameras
          </Link>
          <Link
            href="/products?category=retro-gaming"
            className="hover:text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1"
          >
            Retro Gaming
          </Link>
          <Link
            href="/products?category=vinyl-records"
            className="hover:text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1"
          >
            Vinyl Records
          </Link>
          <Link
            href="/products?category=antique-instruments"
            className="hover:text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1"
          >
            Instruments
          </Link>
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          {/* Real-time Sync Indicator pill */}
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
            <IconsaxSync size={14} className={isSyncing ? 'animate-spin text-sky-400' : 'text-slate-500'} />
            <span>Cross-Tab Sync</span>
          </div>

          {/* Dynamic Cart Trigger */}
          <CartTrigger />

          {/* Admin Panel shortcut */}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-bold text-sky-400 bg-sky-500/10 hover:bg-sky-500 hover:text-slate-950 px-3.5 py-1.5 rounded-full border border-sky-500/30 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <IconsaxShieldCheck size={16} /> Admin Panel
          </Link>
        </div>
      </div>
    </header>
  );
}

