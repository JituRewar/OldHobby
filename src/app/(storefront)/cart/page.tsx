'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

export default function FullCartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, changeQuantity, removeItem, clearCart, subtotal } = useCartStore();

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-64 rounded-3xl bg-card border border-border animate-pulse" />;
  }

  const currentSubtotal = subtotal();
  const shippingEstimate = currentSubtotal >= 150 || currentSubtotal === 0 ? 0 : 15;
  const total = currentSubtotal + shippingEstimate;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Shopping Cart</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review your selected vintage items before proceeding to checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <Card className="text-center py-16 px-4 space-y-4 border-dashed">
          <CardContent className="space-y-4">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
            <h3 className="font-bold text-xl text-foreground">Your Shopping Cart is Empty</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Look around the catalog to find rare rangefinder cameras, retro games, and vinyl records.
            </p>
            <Button asChild size="lg" className="font-bold">
              <Link href="/products">Explore Catalog</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Line items column (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between pb-2">
              <span className="text-sm font-semibold text-foreground">
                Items in Cart ({items.reduce((s, i) => s + i.quantity, 0)})
              </span>
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                Clear Cart
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item) => (
                <Card key={item.productId} className="p-4 flex gap-4 items-center">
                  <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-muted border border-border shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-bold text-sm text-foreground hover:text-primary transition-colors line-clamp-1"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">Unit Price: {formatPrice(item.price)}</p>

                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center rounded-lg border border-input bg-card">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-bold text-foreground">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Order Summary Sidebar (1 col) */}
          <div>
            <Card className="p-6 space-y-6 sticky top-24">
              <CardHeader className="p-0">
                <CardTitle className="text-lg font-bold">Order Summary</CardTitle>
              </CardHeader>

              <CardContent className="p-0 space-y-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">{formatPrice(currentSubtotal)}</span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-foreground">
                    {shippingEstimate === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : formatPrice(shippingEstimate)}
                  </span>
                </div>

                <div className="border-t border-border pt-3 flex justify-between text-base font-extrabold text-foreground">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>

                <Button asChild size="lg" className="w-full font-bold shadow-md">
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>

                <div className="space-y-2 pt-4 border-t border-border text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" /> Guaranteed Authentic Vintage Items
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-primary" /> Shock-Proof Archival Packaging
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
