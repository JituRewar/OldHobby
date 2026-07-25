'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X, Star, Link as LinkIcon } from 'lucide-react';
import Image from 'next/image';

interface ImageItem {
  url: string;
  altText?: string | null;
  displayOrder: number;
}

interface ImageUploaderProps {
  initialImages?: ImageItem[];
  onChange: (images: ImageItem[]) => void;
}

export function ImageUploader({ initialImages = [], onChange }: ImageUploaderProps) {
  const [images, setImages] = useState<ImageItem[]>(initialImages);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const updateImages = (newImages: ImageItem[]) => {
    setImages(newImages);
    onChange(newImages);
  };

  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    const newImage: ImageItem = {
      url: urlInput.trim(),
      altText: 'Product image',
      displayOrder: images.length,
    };
    const updated = [...images, newImage];
    updateImages(updated);
    setUrlInput('');
    setShowUrlInput(false);
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, i) => i !== index).map((img, i) => ({
      ...img,
      displayOrder: i,
    }));
    updateImages(updated);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const target = images[index];
    const rest = images.filter((_, i) => i !== index);
    const reordered = [target, ...rest].map((img, i) => ({
      ...img,
      displayOrder: i,
    }));
    updateImages(reordered);
  };

  return (
    <div className="space-y-4">
      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {images.map((img, idx) => (
          <div
            key={idx}
            className={`group relative aspect-square rounded-lg border-2 overflow-hidden bg-muted ${
              idx === 0 ? 'border-primary shadow-sm' : 'border-border'
            }`}
          >
            <Image
              src={img.url}
              alt={img.altText || `Product image ${idx + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, 25vw"
            />

            {/* Badge for Primary Image */}
            {idx === 0 && (
              <span className="absolute top-2 left-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                Primary
              </span>
            )}

            {/* Action overlay */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              {idx !== 0 && (
                <button
                  type="button"
                  onClick={() => handleSetPrimary(idx)}
                  title="Make Primary"
                  className="p-1.5 rounded-full bg-white/80 hover:bg-white text-foreground transition-colors"
                >
                  <Star className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Remove image"
                className="p-1.5 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {/* Add Image Box */}
        <div className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors flex flex-col items-center justify-center p-4 text-center bg-muted/20">
          <Upload className="h-6 w-6 text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground mb-2">Add Image</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-xs"
          >
            <LinkIcon className="mr-1 h-3 w-3" /> Add Image URL
          </Button>
        </div>
      </div>

      {/* Direct URL Input Modal/Box */}
      {showUrlInput && (
        <div className="flex gap-2 p-3 rounded-lg border border-border bg-card">
          <input
            type="url"
            placeholder="Paste image URL (e.g. https://res.cloudinary.com/... or Unsplash)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <Button type="button" size="sm" onClick={handleAddUrl}>
            Add
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowUrlInput(false)}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
