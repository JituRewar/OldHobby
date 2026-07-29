'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useWishlistStore } from '@/lib/store/wishlist-store';
import { useCartStore } from '@/lib/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const addItemToCart = useCartStore((state) => state.addItem);

  function handleMoveToCart(item: any) {
    addItemToCart({
      productId: item.id,
      slug: item.slug,
      title: item.title,
      price: item.discountPrice ?? item.basePrice,
      imageUrl: item.image || '',
      maxStock: 99,
    });
    removeItem(item.id);
  }

  return (
    <div className="space-y-8 font-body max-w-5xl mx-auto pt-28 pb-16 px-4 md:px-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-serif font-black tracking-tight text-foreground flex items-center gap-3">
            <Heart className="h-7 w-7 text-rose-500 fill-rose-500" /> Saved Wishlist
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Your saved Heavyweight organic cotton tees and favorite colorways.
          </p>
        </div>
        <span className="text-xs font-bold text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
          {items.length} {items.length === 1 ? 'Item' : 'Items'} Saved
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-12 text-center space-y-4 bg-muted/20 my-8">
          <Heart className="h-12 w-12 mx-auto text-muted-foreground/40" />
          <h3 className="font-extrabold text-lg text-foreground">Your wishlist is empty</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Save items while browsing our heavy 240 GSM organic cotton collection to revisit or add to cart later.
          </p>
          <Button asChild className="rounded-full font-bold px-6">
            <Link href="/products">
              Explore Heavyweight Collection <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="relative h-64 w-full bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-xs">
                    No Image
                  </div>
                )}
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-md text-muted-foreground hover:text-destructive shadow-sm"
                  title="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-3">
                {item.categoryName && (
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">
                    {item.categoryName}
                  </span>
                )}
                <Link
                  href={`/products/${item.slug}`}
                  className="font-serif font-extrabold text-foreground hover:text-primary transition-colors text-base block line-clamp-1"
                >
                  {item.title}
                </Link>

                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-black text-foreground">
                    {formatPrice(item.discountPrice ?? item.basePrice)}
                  </span>
                  {item.discountPrice && item.discountPrice < item.basePrice && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPrice(item.basePrice)}
                    </span>
                  )}
                </div>

                <div className="pt-2 flex gap-2">
                  <Button
                    onClick={() => handleMoveToCart(item)}
                    className="w-full font-bold text-xs rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                  >
                    <ShoppingBag className="mr-1.5 h-4 w-4" /> Move to Cart
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
