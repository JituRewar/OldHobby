'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { formatPrice } from '@/lib/utils';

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
  };
}

export function CatalogProductCard({ product }: CatalogProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [added, setAdded] = useState(false);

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
  );
}
