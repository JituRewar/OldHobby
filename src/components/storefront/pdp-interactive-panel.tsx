'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AddToCartButton } from './add-to-cart-button';
import { useCartStore } from '@/lib/store/cart-store';
import { Minus, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { WhatsappModal } from './whatsapp-modal';

interface ProductInfo {
  id: string;
  slug: string;
  title: string;
  basePrice: number;
  discountPrice?: number | null;
  stockQuantity: number;
  images: { url: string }[];
  sku?: string;
  description?: string;
}

export function PdpInteractivePanel({ product }: { product: ProductInfo }) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const [quantity, setQuantity] = useState(1);
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false);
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
    <div className="space-y-8 pt-6 border-t border-primary/10">
      {!isOutOfStock && (
        <div className="flex items-center gap-6">
          <span className="font-label text-[11px] uppercase tracking-widest text-[#5e5e5e] font-bold">Quantity:</span>
          <div className="flex items-center rounded-[2px] border border-primary/20 bg-white h-11">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="px-3 h-full text-secondary hover:text-primary disabled:opacity-30 transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center text-xs font-semibold text-primary">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={quantity >= maxStock}
              className="px-3 h-full text-secondary hover:text-primary disabled:opacity-30 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="font-body text-[11px] text-[#5e5e5e] font-light">
            ({maxStock} available)
          </span>
        </div>
      )}

      {/* Guest Notice if not logged in */}
      {!session?.user && (
        <div className="rounded-[24px] bg-[#F7F3F2] border border-primary/5 p-8 flex flex-col gap-4 text-left">
          <div className="flex items-center gap-2.5 font-label text-[11px] uppercase tracking-wider text-[#264e3d] font-bold">
            <Sparkles className="h-4 w-4" />
            <span>Sign In / Sign Up to Place Orders</span>
          </div>
          <p className="font-body text-xs text-secondary leading-relaxed font-light">
            Create an account or sign in with Google to reserve your heavyweight organic cotton drop and check out.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
            <Link
              href={`/signup?callbackUrl=${encodeURIComponent(`/products/${product.slug}?autoAdd=true&productId=${product.id}`)}&product=${product.slug}&productId=${product.id}`}
              className="w-full sm:w-auto px-8 py-4 bg-primary text-white font-label text-[10px] uppercase tracking-[0.2em] hover:bg-[#264e3d] transition-all rounded-[2px] text-center"
            >
              Sign Up to Order
            </Link>
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/products/${product.slug}?autoAdd=true&productId=${product.id}`)}`}
              className="font-label text-[10px] uppercase tracking-widest text-[#5e5e5e] hover:text-primary transition-colors text-center"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      )}

      {/* Add To Cart CTA Button & WhatsApp Inquiry */}
      <div className="flex items-center gap-4 w-full">
        <AddToCartButton
          product={product}
          quantity={quantity}
          className="flex-1 py-5 text-[10px] uppercase font-bold tracking-widest rounded-[2px]"
        />
        <button
          type="button"
          onClick={() => setIsWhatsappOpen(true)}
          className="h-[54px] w-[54px] rounded-full border border-emerald-500/20 bg-emerald-50 hover:bg-emerald-500/10 hover:border-emerald-500/40 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-all duration-300"
          title="Inquire on WhatsApp"
        >
          <svg className="w-5.5 h-5.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.859 0c3.161.001 6.136 1.233 8.375 3.474 2.238 2.24 3.467 5.218 3.465 8.385-.005 6.537-5.33 11.861-11.86 11.861-2.008-.002-3.98-.512-5.727-1.483L0 24zm6.59-4.817c1.662.986 3.298 1.503 5.267 1.505 5.512 0 9.997-4.482 10.001-9.994.002-2.67-1.037-5.18-2.929-7.073-1.892-1.893-4.407-2.934-7.078-2.936-5.522 0-10.007 4.48-10.01 9.993-.001 2.012.528 3.659 1.547 5.234l-.994 3.633 3.798-.996zM17.91 14.184c-.302-.15-1.785-.882-2.062-.982-.277-.1-.478-.15-.68.15-.202.3-.777.982-.953 1.185-.175.203-.35.228-.652.077-.302-.15-1.275-.47-2.427-1.498-.897-.8-1.502-1.787-1.678-2.088-.175-.302-.018-.465.133-.615.136-.135.302-.35.453-.526.15-.177.202-.302.302-.503.101-.202.051-.377-.025-.527-.076-.15-.68-1.637-.932-2.24-.246-.593-.497-.513-.68-.522-.176-.008-.378-.01-.579-.01-.202 0-.528.075-.805.376-.277.302-1.057 1.033-1.057 2.52s1.082 2.92 1.233 3.122c.15.201 2.13 3.253 5.16 4.561.72.311 1.282.497 1.721.637.723.23 1.38.197 1.901.12.58-.087 1.786-.73 2.038-1.436.252-.703.252-1.306.176-1.437-.075-.132-.277-.207-.58-.357z"/>
          </svg>
        </button>
      </div>

      <WhatsappModal
        isOpen={isWhatsappOpen}
        onClose={() => setIsWhatsappOpen(false)}
        quantity={quantity}
        product={{
          title: product.title,
          sku: product.sku || 'N/A',
          price: product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice),
          description: product.description || '',
          imageUrl: product.images[0]?.url,
        }}
      />
    </div>
  );
}
