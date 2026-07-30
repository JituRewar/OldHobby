'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCartStore } from '@/lib/store/cart-store';
import { createOrder } from './actions';
import { validateCoupon } from '@/app/admin/coupons/actions';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, Truck, Lock, User, MapPin, Tag } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { items, clearCart, subtotal } = useCartStore();

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-64 rounded-3xl bg-card border border-border animate-pulse" />;
  }

  const currentSubtotal = subtotal();
  const shippingEstimate = currentSubtotal >= 150 || currentSubtotal === 0 || appliedCoupon?.code === 'FREESHIP' ? 0 : 15;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const total = Math.max(0, currentSubtotal + shippingEstimate - discountAmount);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setCouponError('');
    setCouponLoading(true);
    const res = await validateCoupon(couponCode, currentSubtotal);
    setCouponLoading(false);
    if (!res.success || !res.code || res.discountAmount === undefined) {
      setCouponError(res.error || 'Invalid coupon.');
      setAppliedCoupon(null);
    } else {
      setAppliedCoupon({ code: res.code, discountAmount: res.discountAmount });
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('guestName', guestName);
    formData.append('guestEmail', guestEmail);
    formData.append('shippingAddress', shippingAddress);
    if (appliedCoupon) {
      formData.append('couponCode', appliedCoupon.code);
    }
    formData.append(
      'items',
      JSON.stringify(
        items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      )
    );

    const res = await createOrder(formData);

    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Failed to submit order.');
    } else {
      clearCart();
      router.push(`/checkout/success?orderId=${res.orderId}`);
    }
  };

  if (items.length === 0) {
    return (
      <Card className="text-center py-16 px-4 space-y-4 border-dashed max-w-lg mx-auto">
        <CardContent className="space-y-4">
          <h3 className="font-bold text-xl text-foreground">Your Cart is Empty</h3>
          <p className="text-sm text-muted-foreground">Add items to your cart before proceeding to checkout.</p>
          <Button asChild size="lg" className="font-bold">
            <a href="/products">Browse Products</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pt-28 pb-16 px-4 md:px-6 font-body">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Secure Checkout</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Complete customer details to place your order.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive font-medium border border-destructive/20">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Customer & Shipping Form (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" /> Customer Contact Information
              </CardTitle>
              <CardDescription>Enter your full name and email for order updates</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jitu Rewar"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Shipping Destination Address
              </CardTitle>
              <CardDescription>Street, Suite/Apartment, City, State/Province, ZIP, Country</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Full Shipping Address *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. 42 Vintage Hobby Way, Suite 100, San Francisco, CA 94107, USA"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Notice */}
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-4 flex items-center gap-3">
              <Lock className="h-5 w-5 text-emerald-600 shrink-0" />
              <div className="text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">Direct Order Placement Enabled</p>
                <p>Your order will be submitted directly to the database and processed into the Admin Management Hub.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Order Summary (1 col) */}
        <div>
          <Card className="p-6 space-y-6 sticky top-24">
            <CardHeader className="p-0">
              <CardTitle className="text-lg font-bold">Order Breakdown</CardTitle>
            </CardHeader>

            <CardContent className="p-0 space-y-4 text-sm">
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-3 items-center text-xs">
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                      <Image src={item.imageUrl} alt={item.title} fill className="object-cover" sizes="48px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{item.title}</p>
                      <p className="text-muted-foreground">{item.quantity} x {formatPrice(item.price)}</p>
                    </div>
                    <span className="font-bold text-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Promo Coupon Box */}
              <div className="border-t border-border pt-3 space-y-2">
                <label className="block text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-primary" /> Promo / Discount Coupon
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="ENTER CODE"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-primary"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !couponCode}
                    className="h-9 text-xs font-bold px-3 shrink-0"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </Button>
                </div>
                {couponError && <p className="text-[11px] font-bold text-destructive">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                    ✓ Coupon &quot;{appliedCoupon.code}&quot; applied successfully!
                  </p>
                )}
              </div>

              <div className="border-t border-border pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">{formatPrice(currentSubtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="font-semibold text-foreground">
                    {shippingEstimate === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : formatPrice(shippingEstimate)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-extrabold">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-{formatPrice(appliedCoupon.discountAmount)}</span>
                  </div>
                )}
                <div className="border-t border-border pt-2 flex justify-between text-base font-extrabold text-foreground">
                  <span>Total Due</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full font-bold shadow-lg" disabled={loading}>
                {loading ? 'Processing Order...' : `Complete & Place Order (${formatPrice(total)})`}
              </Button>

              <div className="space-y-1.5 pt-2 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Inspected Vintage Authenticity
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-primary" /> Archival Shock-Proof Packaging
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
