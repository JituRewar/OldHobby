'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { AddToCartButton } from './add-to-cart-button';
import { IconsaxSparkles, IconsaxShieldCheck } from '@/components/ui/iconsax';
import { useAnimeHover } from '@/lib/hooks/use-anime';
import { useState } from 'react';

import { WishlistButton } from './wishlist-button';

interface ProductCardProps {
  product: {
    id: string;
    slug: string;
    title: string;
    basePrice: number;
    discountPrice?: number | null;
    stockQuantity: number;
    isFeatured?: boolean;
    category?: { name: string; slug: string } | null;
    images: { url: string; altText?: string | null }[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState('L');
  const primaryImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop';
  const isOutOfStock = product.stockQuantity <= 0;
  const isSale = !!product.discountPrice && product.discountPrice < product.basePrice;

  const { elementRef, handleMouseEnter, handleMouseLeave } = useAnimeHover();

  return (
    <div
      ref={(el) => {
        elementRef.current = el;
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-white border border-[#E2E8F0] hover:border-[#D97706]/40 transition-all duration-300 shadow-sm hover:shadow-md font-satoshi"
    >
      <div>
        {/* Image Container with Badges */}
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[4/5] overflow-hidden bg-[#F8FAFC] focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:outline-none"
          aria-label={`View details for ${product.title}`}
        >
          <Image
            src={primaryImage}
            alt={product.images[0]?.altText || product.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />

          {/* Status Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {isSale && (
              <span className="rounded-full bg-[#1E293B] px-3 py-1 text-[10px] font-black text-white shadow-sm">
                LIMITED DROP SALE
              </span>
            )}
            {product.isFeatured && (
              <span className="rounded-full bg-[#D97706] px-3 py-1 text-[10px] font-black text-white shadow-sm flex items-center gap-1">
                <IconsaxSparkles size={12} /> 240 GSM HEAVY
              </span>
            )}
            {isOutOfStock && (
              <span className="rounded-full bg-rose-600 px-3 py-1 text-[10px] font-black text-white shadow-sm">
                SOLD OUT
              </span>
            )}
          </div>

          {/* Wishlist Toggle Button */}
          <div className="absolute top-3 right-3 z-20">
            <WishlistButton
              product={{
                id: product.id,
                slug: product.slug,
                title: product.title,
                basePrice: product.basePrice,
                discountPrice: product.discountPrice,
                image: primaryImage,
                categoryName: product.category?.name,
              }}
            />
          </div>

          <div className="absolute bottom-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-[10px] font-bold text-[#1E293B] border border-[#E2E8F0] shadow-sm">
              <IconsaxShieldCheck size={12} className="text-[#D97706]" /> 100% Organic Cotton
            </span>
          </div>
        </Link>

        {/* Info */}
        <div className="p-5 space-y-3">
          {product.category && (
            <p className="text-[11px] font-black uppercase tracking-wider text-[#D97706]">
              {product.category.name}
            </p>
          )}

          <Link href={`/products/${product.slug}`} className="block focus-visible:ring-2 focus-visible:ring-[#D97706] rounded">
            <h3 className="font-serif font-extrabold text-[#1E293B] text-[16px] leading-snug line-clamp-2 group-hover:text-[#D97706] transition-colors duration-150">
              {product.title}
            </h3>
          </Link>

          {/* Size Swatches Selector */}
          <div className="pt-1 flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase text-[#94A3B8] mr-1">Fit Size:</span>
            {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`h-6 min-w-6 px-1.5 rounded text-[10px] font-black transition-all ${
                  selectedSize === sz
                    ? 'bg-[#1E293B] text-white shadow-sm'
                    : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price & Action */}
      <div className="p-5 pt-0 flex items-center justify-between gap-3 border-t border-[#F1F5F9] mt-2 pt-4">
        <div>
          {isSale ? (
            <div className="flex items-baseline gap-1.5">
              <span className="text-[18px] font-black text-[#D97706]">
                {formatPrice(product.discountPrice!)}
              </span>
              <span className="text-[12px] text-[#94A3B8] line-through font-semibold">
                {formatPrice(product.basePrice)}
              </span>
            </div>
          ) : (
            <span className="text-[18px] font-black text-[#1E293B]">
              {formatPrice(product.basePrice)}
            </span>
          )}
        </div>

        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
