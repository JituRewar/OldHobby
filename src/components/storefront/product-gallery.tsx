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
    <div className="space-y-4">
      {/* Primary Main Image Box */}
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-muted border border-border shadow-sm">
        <Image
          src={activeImage}
          alt={images[selectedIndex]?.altText || title}
          fill
          priority
          className="object-cover transition-all duration-300"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>

      {/* Thumbnail Navigation Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                selectedIndex === idx ? 'border-primary shadow-sm scale-95' : 'border-border hover:border-primary/50'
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
