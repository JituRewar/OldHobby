'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface SimpleProduct {
  id: string;
  slug: string;
  title: string;
  basePrice: number;
  discountPrice?: number | null;
  image?: string;
}

export function RecentlyViewed({ currentProduct }: { currentProduct: SimpleProduct }) {
  const [recentItems, setRecentItems] = useState<SimpleProduct[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('oldhobby_recently_viewed');
      let items: SimpleProduct[] = stored ? JSON.parse(stored) : [];

      // Filter out current product
      const otherItems = items.filter((i) => i.id !== currentProduct.id);

      // Render other items immediately to maintain fast UI responsiveness
      setRecentItems(otherItems.slice(0, 4));

      if (otherItems.length > 0) {
        const ids = otherItems.map((i) => i.id).join(',');
        fetch(`/api/products/validate?ids=${encodeURIComponent(ids)}`)
          .then((res) => {
            if (res.ok) return res.json();
            throw new Error('Validation failed');
          })
          .then((data) => {
            const validIds = data.validIds || [];
            const validatedOther = otherItems.filter((i) => validIds.includes(i.id));
            setRecentItems(validatedOther.slice(0, 4));

            // Save the validated list + currentProduct to localStorage
            const updated = [currentProduct, ...validatedOther].slice(0, 8);
            localStorage.setItem('oldhobby_recently_viewed', JSON.stringify(updated));
          })
          .catch((err) => {
            console.error('Recently viewed validation error:', err);
          });
      } else {
        const updated = [currentProduct].slice(0, 8);
        localStorage.setItem('oldhobby_recently_viewed', JSON.stringify(updated));
      }
    } catch {
      // Ignore storage error
    }
  }, [currentProduct]);

  if (recentItems.length === 0) return null;

  return (
    <section className="space-y-6 pt-10 border-t border-border font-satoshi">
      <h2 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
        <Clock className="h-5 w-5 text-primary" /> Recently Viewed Silhouettes
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {recentItems.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.slug}`}
            className="group rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all p-3 space-y-2 block"
          >
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-muted">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                  No Image
                </div>
              )}
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-xs text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {item.title}
              </h4>
              <p className="text-xs font-black text-foreground">
                {formatPrice(item.discountPrice ?? item.basePrice)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
