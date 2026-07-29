'use client';

import { useWishlistStore, WishlistItem } from '@/lib/store/wishlist-store';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function WishlistButton({
  product,
  variant = 'icon',
}: {
  product: WishlistItem;
  variant?: 'icon' | 'button';
}) {
  const { toggleItem, isInWishlist } = useWishlistStore();
  const active = isInWishlist(product.id);

  if (variant === 'button') {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => toggleItem(product)}
        className={`rounded-full font-bold h-12 px-5 transition-colors ${
          active ? 'border-rose-500/50 bg-rose-500/10 text-rose-600' : 'border-border hover:bg-muted'
        }`}
      >
        <Heart className={`mr-2 h-4 w-4 ${active ? 'fill-rose-500 text-rose-500' : ''}`} />
        {active ? 'Saved in Wishlist' : 'Add to Wishlist'}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem(product);
      }}
      className={`p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
        active
          ? 'bg-rose-500 text-white shadow-rose-500/30'
          : 'bg-white/80 text-muted-foreground hover:text-rose-500 hover:bg-white'
      }`}
      title={active ? 'Remove from Wishlist' : 'Save to Wishlist'}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-current' : ''}`} />
    </button>
  );
}
