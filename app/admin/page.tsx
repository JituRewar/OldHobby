import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Package, ShoppingBag, AlertTriangle, Plus, ArrowRight, Activity } from 'lucide-react';

export default async function AdminDashboardOverview() {
  await assertAdmin();

  // Aggregate metrics via Prisma queries
  const [
    totalOrdersCount,
    publishedProductsCount,
    lowStockCount,
    revenueAggregate,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
    prisma.product.count({ where: { status: 'PUBLISHED', stockQuantity: { lte: 5 } } }),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { paymentStatus: 'PAID' },
    }),
    prisma.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const totalRevenue = revenueAggregate._sum.totalAmount ? Number(revenueAggregate._sum.totalAmount) : 0;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground">
            Real-time catalog analytics, stock alerts, and store activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="mr-1.5 h-4 w-4" /> Add New Product
            </Link>
          </Button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">From verified paid orders</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrdersCount}</div>
            <p className="text-xs text-muted-foreground mt-1">All processed & pending orders</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Products</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedProductsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Live in storefront catalog</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock Warnings</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${lowStockCount > 0 ? 'text-amber-500' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-amber-600' : ''}`}>
              {lowStockCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Products with ≤ 5 units left</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action Banner + Recent Audit Trail */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="h-5 w-5 text-primary" /> Admin Audit Log
                </CardTitle>
                <CardDescription>Recent catalog and order updates made by whitelisted admins</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {recentAuditLogs.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">
                No administrative actions logged yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentAuditLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between p-3 rounded-lg bg-muted/40 border border-border text-xs">
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{log.summary}</p>
                      <p className="text-muted-foreground">By <span className="font-mono text-foreground">{log.actorEmail}</span></p>
                    </div>
                    <span className="text-muted-foreground text-[10px] whitespace-nowrap ml-2">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Navigation Card */}
        <Card className="shadow-sm flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-lg">Quick Management</CardTitle>
            <CardDescription>Direct shortcuts to manage catalog & orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/admin/products">
                <span>Manage Inventory & Products</span>
                <ArrowRight className="h-4 w-4 ml-1 text-muted-foreground" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/admin/orders">
                <span>View Customer Orders</span>
                <ArrowRight className="h-4 w-4 ml-1 text-muted-foreground" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/admin/products/new">
                <span>Create New Listing</span>
                <Plus className="h-4 w-4 ml-1 text-muted-foreground" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
