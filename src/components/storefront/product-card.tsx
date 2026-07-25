'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { AddToCartButton } from './add-to-cart-button';
import { IconsaxSparkles, IconsaxShieldCheck } from '@/components/ui/iconsax';
import { useAnimeHover } from '@/lib/hooks/use-anime';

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
  const primaryImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=600&auto=format&fit=crop';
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
      className="group relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-[#020617] border border-[#1e293b] hover:border-sky-500/50 transition-colors shadow-token-1 font-satoshi"
    >
      <div>
        {/* Image Container with Badges */}
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-square overflow-hidden bg-slate-900 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
          aria-label={`View details for ${product.title}`}
        >
          <Image
            src={primaryImage}
            alt={product.images[0]?.altText || product.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />

          {/* Status Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {isSale && (
              <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-black text-slate-950 shadow-token-1">
                SALE
              </span>
            )}
            {product.isFeatured && (
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-slate-950 shadow-token-1 flex items-center gap-1">
                <IconsaxSparkles size={12} /> FEATURED
              </span>
            )}
            {isOutOfStock && (
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white shadow-token-1">
                SOLD OUT
              </span>
            )}
          </div>

          <div className="absolute bottom-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 backdrop-blur px-2.5 py-1 text-[10px] font-bold text-sky-400 border border-slate-700">
              <IconsaxShieldCheck size={12} /> Tested
            </span>
          </div>
        </Link>

        {/* Info */}
        <div className="p-4 space-y-2">
          {product.category && (
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {product.category.name}
            </p>
          )}

          <Link href={`/products/${product.slug}`} className="block focus-visible:ring-2 focus-visible:ring-sky-400 rounded">
            <h3 className="font-extrabold text-white text-[14px] leading-snug line-clamp-2 group-hover:text-sky-400 transition-colors duration-150">
              {product.title}
            </h3>
          </Link>
        </div>
      </div>

      {/* Price & Action */}
      <div className="p-4 pt-0 flex items-center justify-between gap-2 border-t border-slate-800/60 mt-2">
        <div>
          {isSale ? (
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] font-black text-emerald-400">
                {formatPrice(product.discountPrice!)}
              </span>
              <span className="text-[12px] text-slate-500 line-through">
                {formatPrice(product.basePrice)}
              </span>
            </div>
          ) : (
            <span className="text-[16px] font-black text-white">
              {formatPrice(product.basePrice)}
            </span>
          )}
        </div>

        <AddToCartButton product={product} />
      </div>
    </div>
  );
}

