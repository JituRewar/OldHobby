'use client';

import { useCartStore } from '@/lib/store/cart-store';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface LandingQuickAddProps {
  product: {
    id: string;
    slug: string;
    title: string;
    basePrice: number;
    discountPrice?: number | null;
    images: { url: string }[];
    stockQuantity: number;
  };
}

export function LandingQuickAdd({ product }: LandingQuickAddProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [added, setAdded] = useState(false);

  const price = product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice);
  const imageUrl = product.images[0]?.url || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAcCwEY6QtBVx3BXys2cdgq2RlMXUFR1KVBGQTDnR13tHtt4PtUgFnA23bdaptNMWtxPHN7dRyH_1lIZqwrLf_YdZoQaCB4A9I1dM54ZAwDVpzIlLH6Bz0YOGf0FSdqJa0MWp0eUCPw47MPPOfEzm6KHVy2yBiz8fiu8n-P86bC8429vDRuzoYXzrYk7UsqQMVXcDYQvjCk6-MtxJ67ahReMTGDNJ-FXb5dzh0y7CVENPlemgf18lLz_XPuX7qyYmfDd_pjwP8EexE';

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    // Check if user is logged in
    if (!session) {
      router.push('/login?callbackUrl=' + encodeURIComponent(window.location.pathname));
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price,
      imageUrl,
      maxStock: product.stockQuantity,
    });

    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <button
      onClick={handleQuickAdd}
      disabled={product.stockQuantity <= 0}
      className={`absolute bottom-0 left-0 right-0 py-4 font-label text-[10px] uppercase tracking-[0.25em] transition-all transform translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 ${
        added ? 'bg-[#264e3d] text-white' : 'bg-primary text-white hover:bg-[#264e3d]'
      }`}
    >
      {product.stockQuantity <= 0 ? 'Out of Stock' : added ? 'Added to Cart ✓' : 'Quick Add +'}
    </button>
  );
}
