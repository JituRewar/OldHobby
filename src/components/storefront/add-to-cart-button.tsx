'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store/cart-store';
import { IconsaxBag } from '@/components/ui/iconsax';
import { Check, Lock } from 'lucide-react';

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
  const { data: session } = useSession();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const isOutOfStock = product.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    // Guest Authentication Guard: Redirect unauthenticated users to signup/login with product slug & ID in URL
    if (!session?.user) {
      const targetUrl = `/products/${product.slug}?autoAdd=true&productId=${product.id}`;
      const signupRedirectUrl = `/signup?callbackUrl=${encodeURIComponent(targetUrl)}&product=${product.slug}&productId=${product.id}`;
      router.push(signupRedirectUrl);
      return;
    }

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
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-extrabold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
        added
          ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-600 font-black'
          : isOutOfStock
          ? 'bg-[#F1F5F9] border border-[#E2E8F0] text-[#94A3B8]'
          : 'bg-[#D97706] text-white hover:bg-[#B45309] shadow-sm active:scale-95'
      } ${className}`}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" /> Added to Cart
        </>
      ) : isOutOfStock ? (
        'Sold Out'
      ) : !session?.user ? (
        <>
          <Lock size={13} className="opacity-80" /> Sign In & Add to Cart
        </>
      ) : (
        <>
          <IconsaxBag size={14} /> Add to Cart
        </>
      )}
    </button>
  );
}
