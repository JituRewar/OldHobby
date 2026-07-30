'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { AddToCartButton } from './add-to-cart-button';
import { IconsaxSparkles, IconsaxShieldCheck } from '@/components/ui/iconsax';
import { useAnimeHover } from '@/lib/hooks/use-anime';
import { useState } from 'react';
import { WhatsappModal } from './whatsapp-modal';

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
    sku?: string;
    description?: string;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState('L');
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false);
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsWhatsappOpen(true);
            }}
            className="flex items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-50/50 hover:bg-emerald-500/10 hover:border-emerald-500/40 text-emerald-600 p-2 transition-all duration-300 hover:scale-110 active:scale-95 shrink-0"
            title="Inquire on WhatsApp"
          >
            <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.859 0c3.161.001 6.136 1.233 8.375 3.474 2.238 2.24 3.467 5.218 3.465 8.385-.005 6.537-5.33 11.861-11.86 11.861-2.008-.002-3.98-.512-5.727-1.483L0 24zm6.59-4.817c1.662.986 3.298 1.503 5.267 1.505 5.512 0 9.997-4.482 10.001-9.994.002-2.67-1.037-5.18-2.929-7.073-1.892-1.893-4.407-2.934-7.078-2.936-5.522 0-10.007 4.48-10.01 9.993-.001 2.012.528 3.659 1.547 5.234l-.994 3.633 3.798-.996zM17.91 14.184c-.302-.15-1.785-.882-2.062-.982-.277-.1-.478-.15-.68.15-.202.3-.777.982-.953 1.185-.175.203-.35.228-.652.077-.302-.15-1.275-.47-2.427-1.498-.897-.8-1.502-1.787-1.678-2.088-.175-.302-.018-.465.133-.615.136-.135.302-.35.453-.526.15-.177.202-.302.302-.503.101-.202.051-.377-.025-.527-.076-.15-.68-1.637-.932-2.24-.246-.593-.497-.513-.68-.522-.176-.008-.378-.01-.579-.01-.202 0-.528.075-.805.376-.277.302-1.057 1.033-1.057 2.52s1.082 2.92 1.233 3.122c.15.201 2.13 3.253 5.16 4.561.72.311 1.282.497 1.721.637.723.23 1.38.197 1.901.12.58-.087 1.786-.73 2.038-1.436.252-.703.252-1.306.176-1.437-.075-.132-.277-.207-.58-.357z"/>
            </svg>
          </button>
          <AddToCartButton product={product} />
        </div>
      </div>

      <WhatsappModal
        isOpen={isWhatsappOpen}
        onClose={() => setIsWhatsappOpen(false)}
        product={{
          title: product.title,
          sku: product.sku || 'N/A',
          price: isSale && product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice),
          description: product.description || '',
          imageUrl: primaryImage,
        }}
      />
    </div>
  );
}
