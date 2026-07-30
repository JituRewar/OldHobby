'use client';

import { useState } from 'react';
import Image from 'next/image';

interface GalleryImage {
  url: string;
  altText?: string | null;
}

export function ProductGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const fallbackUrl = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=800&auto=format&fit=crop';
  const activeImage = images[selectedIndex]?.url || fallbackUrl;

  return (
    <div className="space-y-6">
      {/* Primary Main Image Box */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[32px] bg-[#F4F2EE] border border-primary/5 shadow-[0_4px_30px_rgba(0,0,0,0.015)]">
        <Image
          src={activeImage}
          alt={images[selectedIndex]?.altText || title}
          fill
          priority
          className="object-cover transition-transform duration-1000 ease-out"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>

      {/* Thumbnail Navigation Strip */}
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border transition-all duration-300 ${
                selectedIndex === idx 
                  ? 'border-primary ring-2 ring-primary/10 shadow-sm scale-[0.98]' 
                  : 'border-primary/10 hover:border-primary/40 bg-white'
              }`}
            >
              <Image
                src={img.url}
                alt={img.altText || `${title} thumbnail ${idx + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
