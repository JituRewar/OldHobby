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
    <div className="fixed inset-0 z-50 flex justify-end bg-primary/25 backdrop-blur-sm animate-in fade-in duration-200 font-body">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={closeCart} aria-hidden="true" />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-md bg-[#FAF9F6] border-l border-primary/10 h-full flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-primary/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-headline text-lg font-medium text-primary">
            <IconsaxBag size={22} className="text-[#264e3d]" />
            <span>Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold text-[#264e3d] bg-[#264e3d]/10 px-2.5 py-1 rounded-full border border-[#264e3d]/20 uppercase tracking-widest">
              <SVGatorSyncPulseRing size={14} />
              <span>{isSyncing ? 'Syncing...' : 'Live Sync'}</span>
            </div>
            <button
              type="button"
              onClick={closeCart}
              className="p-2 rounded-full hover:bg-primary/5 text-secondary hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary/20"
              aria-label="Close cart drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Item List Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-6">
              <div className="mx-auto h-16 w-16 rounded-full bg-primary/5 border border-primary/5 flex items-center justify-center text-[#264e3d]">
                <IconsaxBag size={32} />
              </div>
              <h4 className="font-headline text-2xl text-primary font-normal">Your Cart is Empty</h4>
              <p className="text-xs text-secondary max-w-xs mx-auto leading-relaxed font-light">
                Explore our curated 400 GSM organic cotton tees, engineered fits, and seasonal drops.
              </p>
              <Button asChild onClick={closeCart} variant="outline" size="sm" className="rounded-full font-bold border-primary/20 text-[#264e3d] hover:bg-primary/5 bg-transparent">
                <Link href="/products">Browse Catalog</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex gap-4 p-4 rounded-2xl bg-white border border-primary/5 shadow-sm"
              >
                {/* Item Thumbnail */}
                <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-[#f1edec] shrink-0 border border-primary/5">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1B1B1B]/5" />
                  )}
                </div>

                {/* Info & Quantity controls */}
                <div className="flex-grow flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="font-headline font-medium text-sm text-primary line-clamp-1 hover:text-[#264e3d] transition-colors"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-secondary hover:text-rose-600 transition-colors p-1 rounded"
                        title="Remove item"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-secondary mt-1">
                      Size: {item.size}
                    </p>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-lg border border-primary/20 bg-white px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                        className="p-1 text-[#5e5e5e] hover:text-[#264e3d]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-primary">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        className="p-1 text-[#5e5e5e] hover:text-[#264e3d] disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-primary">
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
          <div className="p-4 sm:p-6 border-t border-primary/10 bg-[#FAF9F6] space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-base font-bold text-primary">
                <span>Subtotal</span>
                <span className="text-[#264e3d] font-bold">{formatPrice(currentSubtotal)}</span>
              </div>
              <p className="text-[10px] text-[#5e5e5e] tracking-wider uppercase">
                Shipping & taxes calculated at checkout screen.
              </p>
            </div>

            <div className="space-y-2.5">
              <Button asChild onClick={closeCart} className="w-full font-bold rounded-full bg-primary text-white hover:opacity-90 transition-opacity h-12 text-[11px] uppercase tracking-[0.2em]" size="lg">
                <Link href="/checkout" className="flex items-center justify-center gap-1">
                  Proceed to Checkout <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild onClick={closeCart} variant="outline" className="w-full rounded-full border-primary/20 text-[#5e5e5e] hover:bg-primary/5 hover:text-primary transition-all font-bold h-12 text-[11px] uppercase tracking-[0.2em] bg-transparent">
                <Link href="/cart">View Full Cart Page</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

