'use client';

import { useEffect, useRef, useState } from 'react';
import { useCartStore } from '@/lib/store/cart-store';
import { IconsaxBag } from '@/components/ui/iconsax';
import { animateCartPulse } from '@/lib/hooks/use-anime';

export function CartTrigger() {
  const [mounted, setMounted] = useState(false);
  const itemCount = useCartStore((s) => s.itemCount());
  const toggleCart = useCartStore((s) => s.toggleCart);
  const badgeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && badgeRef.current) {
      animateCartPulse(badgeRef.current);
    }
  }, [itemCount, mounted]);

  return (
    <button
      type="button"
      onClick={toggleCart}
      className="relative p-2.5 rounded-full bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-white transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
      title="Open Shopping Cart Drawer"
      aria-label={`Shopping Cart with ${mounted ? itemCount : 0} items`}
    >
      <IconsaxBag size={20} className="text-sky-400" />
      {mounted && itemCount > 0 && (
        <span
          ref={badgeRef}
          className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-[11px] font-black text-slate-950 shadow-token-1"
        >
          {itemCount}
        </span>
      )}
    </button>
  );
}

