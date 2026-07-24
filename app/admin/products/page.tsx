import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Edit, ExternalLink, Package } from 'lucide-react';
import ProductTableActions from './product-table-actions';

type SearchParams = {
  q?: string;
  status?: string;
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await assertAdmin();
  const params = await searchParams;

  const where = {
    ...(params.q && {
      OR: [
        { title: { contains: params.q, mode: 'insensitive' as const } },
        { sku: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.status && params.status !== 'ALL' && {
      status: params.status as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
    }),
  };

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Products & Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Manage store listings, draft preview status, pricing, and stock levels.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="mr-1.5 h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <Card className="p-4 shadow-sm">
        <form method="GET" className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            name="q"
            defaultValue={params.q || ''}
            placeholder="Search by title or SKU..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <select
            name="status"
            defaultValue={params.status || 'ALL'}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published Only</option>
            <option value="DRAFT">Drafts Only</option>
            <option value="ARCHIVED">Archived Only</option>
          </select>
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </Card>

      {/* Products Data Table */}
      <Card className="shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {products.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3">
              <Package className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="font-semibold text-foreground">No products found</p>
              <p className="text-sm text-muted-foreground">Create a new product or modify your search filters.</p>
              <Button asChild variant="outline">
                <Link href="/admin/products/new">
                  <Plus className="mr-1.5 h-4 w-4" /> Create Product
                </Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Stock</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((product) => {
                    const primaryImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=300&auto=format&fit=crop';
                    const isLowStock = product.stockQuantity <= 5 && product.status === 'PUBLISHED';

                    return (
                      <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                        {/* Title & Image */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-10 rounded-md overflow-hidden bg-muted shrink-0 border border-border">
                              <Image
                                src={primaryImage}
                                alt={product.title}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground truncate max-w-xs">{product.title}</p>
                              <p className="text-xs text-muted-foreground font-mono">SKU: {product.sku}</p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3 text-muted-foreground">
                          {product.category?.name || 'Uncategorized'}
                        </td>

                        {/* Price */}
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">
                            {formatPrice(Number(product.basePrice))}
                          </div>
                          {product.discountPrice && (
                            <div className="text-xs text-emerald-600 font-medium">
                              Sale: {formatPrice(Number(product.discountPrice))}
                            </div>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${isLowStock ? 'text-amber-600' : 'text-foreground'}`}>
                              {product.stockQuantity}
                            </span>
                            {isLowStock && (
                              <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                                Low Stock
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                              product.status === 'PUBLISHED'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : product.status === 'DRAFT'
                                ? 'bg-amber-500/10 text-amber-600'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {product.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {product.status === 'PUBLISHED' && (
                              <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="View PDP">
                                <Link href={`/products/${product.slug}`} target="_blank">
                                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                </Link>
                              </Button>
                            )}
                            <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="Edit Product">
                              <Link href={`/admin/products/${product.id}/edit`}>
                                <Edit className="h-4 w-4 text-muted-foreground" />
                              </Link>
                            </Button>
                            <ProductTableActions productId={product.id} productTitle={product.title} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
