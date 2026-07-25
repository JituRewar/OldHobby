import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, ShoppingBag, MapPin, Mail, ShieldCheck } from 'lucide-react';

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;

  if (!orderId) {
    notFound();
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: {
            select: {
              title: true,
              sku: true,
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      {/* Top Banner */}
      <Card className="border-emerald-500/30 bg-emerald-500/5 text-center p-8 shadow-sm">
        <CardContent className="space-y-4 p-0">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Order Confirmed!</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Thank you for your purchase from OldHobby. Order <span className="font-mono font-bold text-foreground">#{order.id.slice(-6)}</span> has been received.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Customer & Shipping Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Mail className="h-4 w-4 text-primary" /> Customer Information
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">{order.guestName || 'Valued Customer'}</p>
            <p className="text-xs text-muted-foreground">{order.guestEmail}</p>
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" /> Delivery Address
          </div>
          <p className="text-xs text-foreground font-medium whitespace-pre-line leading-relaxed">
            {order.shippingAddress}
          </p>
        </Card>
      </div>

      {/* Ordered Line Items */}
      <Card className="p-6 space-y-4">
        <CardHeader className="p-0 pb-2 border-b border-border">
          <CardTitle className="text-lg font-bold flex items-center justify-between">
            <span>Purchased Collectibles ({order.items.length})</span>
            <span className="text-xs font-normal text-muted-foreground">
              Status: <span className="font-bold text-emerald-600 uppercase">{order.shippingStatus}</span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 space-y-3">
          {order.items.map((item) => {
            const imgUrl = item.product.images[0]?.url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=200&auto=format&fit=crop';
            return (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 text-xs">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                    <Image src={imgUrl} alt={item.product.title} fill className="object-cover" sizes="48px" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{item.product.title}</p>
                    <p className="text-muted-foreground font-mono">SKU: {item.product.sku}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground">{item.quantity} x {formatPrice(Number(item.priceAtPurchase))}</p>
                  <p className="font-bold text-foreground text-sm">{formatPrice(item.quantity * Number(item.priceAtPurchase))}</p>
                </div>
              </div>
            );
          })}

          <div className="border-t border-border pt-4 flex justify-between items-baseline font-black text-lg text-foreground">
            <span>Total Paid</span>
            <span className="text-primary">{formatPrice(Number(order.totalAmount))}</span>
          </div>
        </CardContent>
      </Card>

      {/* Return Home CTA */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <Button asChild size="lg" className="font-bold">
          <Link href="/products">
            <ShoppingBag className="mr-2 h-4 w-4" /> Continue Shopping
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="font-semibold">
          <Link href="/admin/orders">
            <ShieldCheck className="mr-2 h-4 w-4" /> View in Admin Orders Hub
          </Link>
        </Button>
      </div>
    </div>
  );
}
