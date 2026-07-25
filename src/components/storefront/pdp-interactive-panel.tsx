'use client';

import { useState } from 'react';
import { AddToCartButton } from './add-to-cart-button';
import { Minus, Plus } from 'lucide-react';

interface ProductInfo {
  id: string;
  slug: string;
  title: string;
  basePrice: number;
  discountPrice?: number | null;
  stockQuantity: number;
  images: { url: string }[];
}

export function PdpInteractivePanel({ product }: { product: ProductInfo }) {
  const [quantity, setQuantity] = useState(1);
  const maxStock = Math.max(0, product.stockQuantity);
  const isOutOfStock = maxStock <= 0;

  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrement = () => setQuantity((q) => Math.min(maxStock, q + 1));

  return (
    <div className="space-y-6 pt-4 border-t border-border">
      {!isOutOfStock && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-foreground">Quantity:</span>
          <div className="flex items-center rounded-lg border border-input bg-card">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-foreground">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={quantity >= maxStock}
              className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-muted-foreground">
            ({maxStock} unit{maxStock !== 1 ? 's' : ''} available)
          </span>
        </div>
      )}

      {/* Add To Cart CTA Button */}
      <AddToCartButton
        product={product}
        quantity={quantity}
        className="w-full py-6 text-base font-bold shadow-lg"
      />
    </div>
  );
}
