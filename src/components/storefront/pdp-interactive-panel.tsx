'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AddToCartButton } from './add-to-cart-button';
import { useCartStore } from '@/lib/store/cart-store';
import { Minus, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface ProductInfo {
  id: string;
  slug: string;
  title: string;
  basePrice: number;
  discountPrice?: number | null;
  stockQuantity: number;
  images: { url: string }[];
}

export function PdpInteractivePanel({ product }: { product: ProductInfo }) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const [quantity, setQuantity] = useState(1);
  const maxStock = Math.max(0, product.stockQuantity);
  const isOutOfStock = maxStock <= 0;

  // Auto-add to cart upon successful login return if autoAdd=true was present in URL params
  useEffect(() => {
    if (session?.user && searchParams.get('autoAdd') === 'true') {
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
        1
      );
      openCart();
      // Clean up URL query parameters
      router.replace(`/products/${product.slug}`, { scroll: false });
    }
  }, [session, searchParams, product, addItem, openCart, router]);

  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrement = () => setQuantity((q) => Math.min(maxStock, q + 1));

  return (
    <div className="space-y-6 pt-4 border-t border-[#E2E8F0] font-satoshi">
      {!isOutOfStock && (
        <div className="flex items-center gap-4">
          <span className="text-xs font-black uppercase tracking-wider text-[#1E293B]">Quantity:</span>
          <div className="flex items-center rounded-xl border border-[#CBD5E1] bg-white">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="p-2 text-[#64748B] hover:text-[#1E293B] disabled:opacity-40 transition-colors"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-black text-[#1E293B]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={quantity >= maxStock}
              className="p-2 text-[#64748B] hover:text-[#1E293B] disabled:opacity-40 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs font-bold text-[#64748B]">
            ({maxStock} unit{maxStock !== 1 ? 's' : ''} available)
          </span>
        </div>
      )}

      {/* Guest Notice if not logged in */}
      {!session?.user && (
        <div className="rounded-2xl bg-[#FBF9F5] border border-[#E2E8F0] p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#D97706]">
            <Sparkles className="h-4 w-4" />
            <span>Sign In / Sign Up Required to Add to Cart & Checkout</span>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Create an account or sign in with Google to reserve your 240 GSM organic cotton drop and complete your order.
          </p>
          <div className="pt-1 flex items-center gap-3">
            <Link
              href={`/signup?callbackUrl=${encodeURIComponent(`/products/${product.slug}?autoAdd=true&productId=${product.id}`)}&product=${product.slug}&productId=${product.id}`}
              className="text-xs font-extrabold text-white bg-[#D97706] hover:bg-[#B45309] px-4 py-2 rounded-full shadow-sm"
            >
              Sign Up to Order
            </Link>
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/products/${product.slug}?autoAdd=true&productId=${product.id}`)}`}
              className="text-xs font-bold text-[#1E293B] hover:text-[#D97706]"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      )}

      {/* Add To Cart CTA Button */}
      <AddToCartButton
        product={product}
        quantity={quantity}
        className="w-full py-6 text-sm font-black rounded-full shadow-md"
      />
    </div>
  );
}
