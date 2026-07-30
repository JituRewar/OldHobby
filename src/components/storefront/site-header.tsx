'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCartStore } from '@/lib/store/cart-store';
import { useSyncStore } from '@/lib/store/sync-store';

import { SearchModal } from './search-modal';

export function SiteHeader() {
  const { data: session } = useSession();
  const { itemCount, openCart } = useCartStore();
  const { isSyncing } = useSyncStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const totalCount = itemCount();

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav
        id="navbar"
        className={`fixed top-0 w-full z-50 border-b border-primary/5 bg-background/70 backdrop-blur-xl transition-all duration-500 ${
          scrolled ? 'py-3.5 bg-background/90 shadow-sm' : 'py-5'
        }`}
      >
        <div className="flex justify-between items-center px-6 md:px-margin-desktop w-full max-w-container-max mx-auto">
          <div className="flex items-center gap-12">
            <Link
              href="/"
              className="font-display text-xl uppercase tracking-[0.25em] text-primary hover:text-accent transition-colors"
            >
              OLDHOBBY
            </Link>
            <div className="hidden md:flex gap-8">
              <Link
                href="/products"
                className="font-label text-[11px] uppercase tracking-[0.2em] text-primary hover:text-accent transition-colors pb-1 border-b border-transparent hover:border-accent"
              >
                Shop
              </Link>
              <Link
                href="/products?category=oversized-fits"
                className="font-label text-[11px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors duration-300"
              >
                Collections
              </Link>
              <Link
                href="/wishlist"
                className="font-label text-[11px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors duration-300"
              >
                Wishlist
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {isSyncing && (
              <span className="hidden lg:inline-block text-[10px] font-label uppercase tracking-widest text-accent animate-pulse">
                Live Syncing...
              </span>
            )}

            <button
              onClick={() => setSearchOpen(true)}
              className="hover:text-accent transition-colors flex items-center"
              title="Search Catalog"
            >
              <span className="material-symbols-outlined">search</span>
            </button>

          {session?.user ? (
            <Link
              href="/account"
              className="hover:text-accent transition-colors flex items-center gap-1.5"
              title="My Account"
            >
              <span className="material-symbols-outlined">person</span>
              <span className="hidden xl:inline text-[11px] font-label uppercase tracking-wider text-secondary">
                {session.user.name?.split(' ')[0] || 'Account'}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hover:text-accent transition-colors flex items-center"
              title="Sign In"
            >
              <span className="material-symbols-outlined">person</span>
            </Link>
          )}


          <button
            onClick={openCart}
            className="hover:text-accent transition-colors relative flex items-center"
            title="Shopping Cart"
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            <span
              suppressHydrationWarning
              className="absolute -top-1 -right-1 bg-primary text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-medium"
            >
              {mounted ? totalCount : 0}
            </span>
          </button>
        </div>
      </div>
    </nav>
    <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
