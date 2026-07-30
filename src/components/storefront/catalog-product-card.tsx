'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { WhatsappModal } from './whatsapp-modal';

interface CatalogProductCardProps {
  product: {
    id: string;
    slug: string;
    title: string;
    basePrice: number;
    discountPrice?: number | null;
    stockQuantity: number;
    isFeatured?: boolean;
    category?: { name: string; slug: string } | null;
    images: { url: string }[];
    sku?: string;
    description?: string;
  };
}

export function CatalogProductCard({ product }: CatalogProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [added, setAdded] = useState(false);
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false);

  const price = product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice);
  const primaryImage =
    product.images[0]?.url ||
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBiEm7ZVTnzM5QDE1T-kshE51AVYfmUxDylKuwkq-oHiCzXZyv0Z1uQrgMByRoKqg8Y0iPUHa6SKAGjQApMosRHA4-A06O4sYpw1TFb1-ZEysqapZU9K3eoYcV2mttgHCCOOgkVYc8G21l7uhV-c3y6aS_2B0Z_Y2SjOCnJKaSrqmECsuPwjxS15QhwBURM_dCgBFtZOZA6Hw02OIsfuZJMMHcKr0HnZ68fY6FPIoeLIynY3ujrJPc1';

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price,
      imageUrl: primaryImage,
      maxStock: product.stockQuantity,
    });

    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="group transition-all">
      <div className="aspect-[3/4] overflow-hidden bg-surface-container mb-4 relative">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <div className="relative w-full h-full">
            <Image
              src={primaryImage}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </Link>
        {product.isFeatured && (
          <div className="absolute top-4 left-4">
            <span className="bg-primary text-white font-label text-[10px] px-2 py-1 tracking-widest uppercase">
              Featured
            </span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-start">
        <div className="flex-1 pr-2">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-display text-[18px] mb-1 text-primary hover:text-accent transition-colors">
              {product.title}
            </h3>
          </Link>
          <p className="font-label text-secondary mb-4 font-medium">{formatPrice(price)}</p>
          <div className="flex gap-2 mb-4">
            <div className="w-3 h-3 rounded-full border border-outline/20 bg-[#F5F5DC]" />
            <div className="w-3 h-3 rounded-full border border-outline/20 bg-[#1B1B1B]" />
            <div className="w-3 h-3 rounded-full border border-outline/20 bg-[#4A4E4D]" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsWhatsappOpen(true);
            }}
            className="flex items-center justify-center transition-all duration-300 hover:scale-115 active:scale-90 p-1.5 text-emerald-600 hover:text-emerald-500 rounded-full hover:bg-emerald-50"
            title="Inquire on WhatsApp"
          >
            <svg className="w-5.5 h-5.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.859 0c3.161.001 6.136 1.233 8.375 3.474 2.238 2.24 3.467 5.218 3.465 8.385-.005 6.537-5.33 11.861-11.86 11.861-2.008-.002-3.98-.512-5.727-1.483L0 24zm6.59-4.817c1.662.986 3.298 1.503 5.267 1.505 5.512 0 9.997-4.482 10.001-9.994.002-2.67-1.037-5.18-2.929-7.073-1.892-1.893-4.407-2.934-7.078-2.936-5.522 0-10.007 4.48-10.01 9.993-.001 2.012.528 3.659 1.547 5.234l-.994 3.633 3.798-.996zM17.91 14.184c-.302-.15-1.785-.882-2.062-.982-.277-.1-.478-.15-.68.15-.202.3-.777.982-.953 1.185-.175.203-.35.228-.652.077-.302-.15-1.275-.47-2.427-1.498-.897-.8-1.502-1.787-1.678-2.088-.175-.302-.018-.465.133-.615.136-.135.302-.35.453-.526.15-.177.202-.302.302-.503.101-.202.051-.377-.025-.527-.076-.15-.68-1.637-.932-2.24-.246-.593-.497-.513-.68-.522-.176-.008-.378-.01-.579-.01-.202 0-.528.075-.805.376-.277.302-1.057 1.033-1.057 2.52s1.082 2.92 1.233 3.122c.15.201 2.13 3.253 5.16 4.561.72.311 1.282.497 1.721.637.723.23 1.38.197 1.901.12.58-.087 1.786-.73 2.038-1.436.252-.703.252-1.306.176-1.437-.075-.132-.277-.207-.58-.357z"/>
            </svg>
          </button>


          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stockQuantity <= 0}
            className={`add-to-cart-btn flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 p-1 ${
              added ? 'text-accent scale-125' : 'text-primary hover:text-accent'
            }`}
            title="Add to Cart"
          >
            <span className="material-symbols-outlined text-[24px]">
              {added ? 'check' : 'add_shopping_cart'}
            </span>
          </button>
        </div>
      </div>

      <WhatsappModal
        isOpen={isWhatsappOpen}
        onClose={() => setIsWhatsappOpen(false)}
        product={{
          title: product.title,
          sku: product.sku || 'N/A',
          price: price,
          description: product.description || '',
          imageUrl: primaryImage,
        }}
      />
    </div>
  );
}
