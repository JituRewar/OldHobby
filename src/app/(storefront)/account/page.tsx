import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { User, Package, ShoppingBag, Truck, Calendar, ShieldCheck } from 'lucide-react';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/login?callbackUrl=/account');
  }

  const userEmail = session.user.email;

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { guestEmail: userEmail },
        { user: { email: userEmail } },
      ],
    },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          product: {
            select: {
              title: true,
              slug: true,
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
    },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 pt-28 pb-16 px-4 md:px-6 font-body">
      {/* Profile Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-serif font-black tracking-tight text-foreground flex items-center gap-3">
            <User className="h-8 w-8 text-primary" /> My Account & Order History
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Logged in as <span className="font-mono font-bold text-foreground">{userEmail}</span>
          </p>
        </div>

        <Button asChild variant="outline" className="rounded-full text-xs font-bold">
          <Link href="/products">
            <ShoppingBag className="mr-1.5 h-4 w-4" /> Browse Apparel
          </Link>
        </Button>
      </div>

      {/* Orders List Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" /> Order History ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <Card className="text-center py-12 px-4 space-y-4 border-dashed bg-muted/20">
            <CardContent className="space-y-4 p-0">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/40" />
              <h3 className="font-bold text-lg text-foreground">No orders placed yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Once you place an order, your order receipt, tracking updates, and delivery status will appear here.
              </p>
              <Button asChild className="rounded-full px-6 font-bold">
                <Link href="/products">Shop Heavyweight Collection</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="shadow-sm border-border overflow-hidden">
                <CardHeader className="bg-muted/30 border-b border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <span>Order #{order.id.slice(-8)}</span>
                      <span className="text-muted-foreground font-normal">
                        • {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Shipping Address: {order.shippingAddress}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 uppercase">
                      <Truck className="h-3.5 w-3.5" /> {order.shippingStatus}
                    </span>
                    <span className="font-black text-sm text-foreground">
                      {formatPrice(Number(order.totalAmount))}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="p-4 space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-foreground">{item.product.title}</span>
                        <span className="text-muted-foreground">x{item.quantity}</span>
                      </div>
                      <span className="font-semibold text-foreground">
                        {formatPrice(Number(item.priceAtPurchase))}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
