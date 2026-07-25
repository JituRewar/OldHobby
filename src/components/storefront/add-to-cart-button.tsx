'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/store/cart-store';
import { IconsaxBag } from '@/components/ui/iconsax';
import { Check } from 'lucide-react';

interface ProductForCart {
  id: string;
  slug: string;
  title: string;
  basePrice: number;
  discountPrice?: number | null;
  stockQuantity: number;
  images: { url: string }[];
}

export function AddToCartButton({
  product,
  quantity = 1,
  className = '',
}: {
  product: ProductForCart;
  quantity?: number;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const isOutOfStock = product.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    const price = product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice);
    const imageUrl = product.images[0]?.url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=400&auto=format&fit=crop';

    addItem(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price,
        imageUrl,
        maxStock: product.stockQuantity,
      },
      quantity
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      aria-label={added ? 'Added to Cart' : isOutOfStock ? 'Sold Out' : `Add ${product.title} to cart`}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-extrabold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
        added
          ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
          : isOutOfStock
          ? 'bg-slate-900 border border-slate-800 text-slate-500'
          : 'bg-sky-500 text-slate-950 hover:bg-sky-400 shadow-token-1 active:scale-95'
      } ${className}`}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" /> Added
        </>
      ) : isOutOfStock ? (
        'Sold Out'
      ) : (
        <>
          <IconsaxBag size={14} /> Add to Cart
        </>
      )}
    </button>
  );
}

