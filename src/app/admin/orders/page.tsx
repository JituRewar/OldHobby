import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import OrderRowExpandable from './order-row-expandable';
import SeedOrderButton from './seed-order-button';
import { ShippingStatus, PaymentStatus } from '@/types';

type SearchParams = {
  q?: string;
  status?: string;
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await assertAdmin();
  const params = await searchParams;

  const where = {
    ...(params.q && {
      OR: [
        { guestName: { contains: params.q, mode: 'insensitive' as const } },
        { guestEmail: { contains: params.q, mode: 'insensitive' as const } },
        { id: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.status && params.status !== 'ALL' && {
      shippingStatus: params.status as ShippingStatus,
    }),
  };

  const rawOrders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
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

  const formattedOrders = rawOrders.map((order) => ({
    id: order.id,
    guestName: order.guestName,
    guestEmail: order.guestEmail,
    shippingAddress: order.shippingAddress,
    totalAmount: Number(order.totalAmount),
    paymentStatus: order.paymentStatus as PaymentStatus,
    shippingStatus: order.shippingStatus as ShippingStatus,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      priceAtPurchase: Number(item.priceAtPurchase),
      product: {
        title: item.product.title,
        sku: item.product.sku,
        images: item.product.images.map((img) => ({ url: img.url })),
      },
    })),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Order Management Hub</h1>
          <p className="text-sm text-muted-foreground">
            Track customer purchases, update shipping progress, and review line items.
          </p>
        </div>
        <SeedOrderButton />
      </div>

      {/* Filter / Search */}
      <Card className="p-4 shadow-sm">
        <form method="GET" className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            name="q"
            defaultValue={params.q || ''}
            placeholder="Search by customer name, email, or order ID..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <select
            name="status"
            defaultValue={params.status || 'ALL'}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Shipping Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <Button type="submit" variant="secondary">
            Filter Orders
          </Button>
        </form>
      </Card>

      {/* Orders Table */}
      <Card className="shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {formattedOrders.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3">
              <ShoppingCart className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="font-semibold text-foreground">No customer orders found</p>
              <p className="text-sm text-muted-foreground">
                When customers purchase from the storefront, orders will populate here automatically.
              </p>
              <SeedOrderButton />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order ID</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Total Amount</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Shipping Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {formattedOrders.map((order) => (
                    <OrderRowExpandable key={order.id} order={order} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
