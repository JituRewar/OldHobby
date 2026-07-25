'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { useSyncStore } from '@/lib/store/sync-store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { IconsaxBag, IconsaxSync, IconsaxSparkles } from '@/components/ui/iconsax';
import { SVGatorSyncPulseRing } from '@/components/ui/animated-svg';
import { X, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';

export function CartDrawer() {
  const [mounted, setMounted] = useState(false);
  const { items, isOpen, closeCart, changeQuantity, removeItem, subtotal } = useCartStore();
  const { isSyncing } = useSyncStore();

  useEffect(() => setMounted(true), []);

  if (!mounted || !isOpen) return null;

  const currentSubtotal = subtotal();

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-satoshi">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={closeCart} aria-hidden="true" />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-md bg-[#020617] border-l border-[#1e293b] h-full flex flex-col justify-between shadow-token-4 z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#1e293b] flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-extrabold text-lg text-white">
            <IconsaxBag size={22} className="text-sky-400" />
            <span>Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/30">
              <SVGatorSyncPulseRing size={14} />
              <span>{isSyncing ? 'Syncing...' : 'Live Sync'}</span>
            </div>
            <button
              type="button"
              onClick={closeCart}
              className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400"
              aria-label="Close cart drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Item List Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
                <IconsaxBag size={32} />
              </div>
              <h4 className="font-extrabold text-white text-lg">Your Cart is Empty</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Explore our hand-curated catalog of authenticated vintage 35mm cameras, retro games, and vinyl.
              </p>
              <Button asChild onClick={closeCart} variant="outline" size="sm" className="rounded-full font-bold border-slate-700 text-sky-400 hover:bg-slate-800">
                <Link href="/products">Browse Catalog</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 p-3.5 rounded-[20px] bg-slate-900/90 border border-slate-800/80 shadow-token-1"
              >
                {/* Item Thumbnail */}
                <div className="relative h-20 w-20 rounded-[14px] overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>

                {/* Info & Quantity controls */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="font-bold text-sm text-white line-clamp-1 hover:text-sky-400 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-slate-400 hover:text-rose-400 transition-colors p-1 rounded focus-visible:ring-2 focus-visible:ring-rose-400"
                        title="Remove item"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs font-black text-sky-400 mt-0.5">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-full border border-slate-800 bg-slate-950 px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                        className="p-1 text-slate-400 hover:text-white rounded-full focus-visible:ring-2 focus-visible:ring-sky-400"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-black text-white">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded-full focus-visible:ring-2 focus-visible:ring-sky-400"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="text-xs font-black text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Checkout */}
        {items.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-slate-800 bg-slate-950/90 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-base font-extrabold text-white">
                <span>Subtotal</span>
                <span className="text-sky-400 font-black">{formatPrice(currentSubtotal)}</span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <IconsaxSparkles size={14} className="text-sky-400 shrink-0" />
                Shipping & taxes calculated at checkout screen.
              </p>
            </div>

            <div className="space-y-2.5">
              <Button asChild onClick={closeCart} className="w-full font-extrabold rounded-full bg-sky-500 text-slate-950 hover:bg-sky-400 shadow-token-3 h-12 text-sm" size="lg">
                <Link href="/checkout">
                  Proceed to Checkout <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild onClick={closeCart} variant="outline" className="w-full rounded-full border-slate-800 text-slate-300 hover:bg-slate-900 font-bold">
                <Link href="/cart">View Full Cart Page</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

