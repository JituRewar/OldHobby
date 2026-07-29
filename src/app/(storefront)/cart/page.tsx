'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, changeQuantity, removeItem, clearCart, subtotal } = useCartStore();

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="pt-32 pb-40 max-w-container-max mx-auto px-6 md:px-margin-desktop">
        <div className="h-64 bg-surface-container animate-pulse rounded-sm" />
      </div>
    );
  }

  const currentSubtotal = subtotal();
  const shippingEstimate = 0; // Free express shipping
  const total = currentSubtotal + shippingEstimate;

  return (
    <main className="pt-32 pb-40 max-w-container-max mx-auto px-6 md:px-margin-desktop font-body text-on-background">
      {/* Heading Section */}
      <section className="mb-16">
        <h1 className="font-display text-4xl md:text-6xl text-primary font-normal">Your Shopping Bag</h1>
        <div className="w-24 h-px bg-primary mt-6"></div>
      </section>

      {items.length === 0 ? (
        <div className="py-20 text-center space-y-6 bg-surface-container-low border border-primary/5 p-12 max-w-2xl mx-auto">
          <span className="material-symbols-outlined !text-5xl text-secondary/40">shopping_bag</span>
          <h3 className="font-display text-2xl md:text-3xl text-primary">Your Shopping Bag is Empty</h3>
          <p className="font-body text-sm text-secondary max-w-md mx-auto leading-relaxed">
            Explore our curated 240 GSM organic cotton tees, oversized fits, and signature colorways.
          </p>
          <div className="pt-4">
            <Link
              href="/products"
              className="bg-primary text-white px-10 py-4 font-label text-[11px] uppercase tracking-[0.25em] hover:bg-accent transition-all duration-300 inline-block"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-8 space-y-0">
            <div className="flex justify-between items-center pb-4 border-b border-primary/10 mb-2">
              <span className="font-label text-[11px] uppercase tracking-[0.25em] text-secondary">
                Selected Items ({items.reduce((s, i) => s + i.quantity, 0)})
              </span>
              <button
                type="button"
                onClick={clearCart}
                className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors"
              >
                Clear Cart
              </button>
            </div>

            {items.map((item) => (
              <div key={item.productId} className="flex py-10 border-b border-primary/10 group transition-all">
                <div className="w-32 md:w-48 aspect-[3/4] overflow-hidden bg-surface-container shrink-0 relative">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      className="object-cover grayscale-[0.1] transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 128px, 192px"
                    />
                  )}
                </div>

                <div className="ml-8 flex flex-col justify-between flex-grow">
                  <div>
                    <div className="flex justify-between items-start">
                      <Link href={`/products/${item.slug}`}>
                        <h3 className="font-display text-xl md:text-2xl text-primary hover:text-accent transition-colors">
                          {item.title}
                        </h3>
                      </Link>
                      <p className="font-label text-sm md:text-base text-primary font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                    <p className="font-label text-[10px] uppercase tracking-widest text-secondary mt-2">
                      UNIT PRICE: {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex justify-between items-end pt-4">
                    <div className="flex items-center space-x-4">
                      <span className="font-label text-[10px] uppercase tracking-wider text-accent font-semibold">
                        Quantity
                      </span>
                      <div className="flex items-center border border-primary/20 px-3 py-1">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                          className="px-2 hover:text-accent transition-colors flex items-center"
                          title="Decrease Quantity"
                        >
                          <span className="material-symbols-outlined text-[14px]">remove</span>
                        </button>
                        <span className="px-4 font-label text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="px-2 hover:text-accent transition-colors flex items-center disabled:opacity-30"
                          title="Increase Quantity"
                        >
                          <span className="material-symbols-outlined text-[14px]">add</span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="font-label text-[10px] uppercase tracking-wider text-accent hover:underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-12">
              <Link
                href="/products"
                className="font-label text-[11px] uppercase tracking-[0.2em] text-secondary hover:text-primary flex items-center group transition-colors inline-flex"
              >
                <span className="material-symbols-outlined mr-2 group-hover:-translate-x-1 transition-transform">
                  arrow_back
                </span>
                CONTINUE SHOPPING
              </Link>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-32 bg-surface-container-low p-8 md:p-10 border border-primary/5">
            <h2 className="font-display text-2xl text-primary border-b border-primary/10 pb-6 mb-8">
              Order Summary
            </h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center">
                <span className="font-label text-xs uppercase tracking-wider text-secondary">Subtotal</span>
                <span className="font-body text-base text-primary font-medium">{formatPrice(currentSubtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-label text-xs uppercase tracking-wider text-secondary">Shipping</span>
                <span className="font-label text-[10px] uppercase tracking-widest text-accent italic font-semibold">
                  Free Express Shipping
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-label text-xs uppercase tracking-wider text-secondary">Taxes</span>
                <span className="font-body text-base text-primary font-medium">₹0.00</span>
              </div>
            </div>

            <div className="border-t border-primary/10 pt-6 mb-10 flex justify-between items-center">
              <span className="font-display text-2xl text-primary">Total</span>
              <span className="font-display text-2xl text-primary font-semibold">{formatPrice(total)}</span>
            </div>

            <Link
              href="/checkout"
              className="w-full bg-primary text-white py-5 font-label text-[11px] tracking-[0.25em] uppercase hover:bg-accent transition-all duration-300 inline-block text-center shadow-sm active:scale-[0.98] mb-6"
            >
              Proceed to Checkout
            </Link>

            <div className="flex flex-col space-y-4 items-center">
              <p className="font-label text-[9px] uppercase tracking-wider text-secondary text-center leading-relaxed">
                Secure SSL encryption. All orders are processed in INR (₹).
              </p>
              <div className="flex space-x-4 opacity-40 text-primary">
                <span className="material-symbols-outlined">credit_card</span>
                <span className="material-symbols-outlined">payments</span>
                <span className="material-symbols-outlined">local_shipping</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
