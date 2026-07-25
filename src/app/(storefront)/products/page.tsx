import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/storefront/product-card';
import { CatalogFilterBar } from '@/components/storefront/catalog-filter-bar';
import { IconsaxBag } from '@/components/ui/iconsax';

type SearchParams = {
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  stock?: 'in' | 'out';
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: string;
};

export default async function ProductsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? '1');
  const pageSize = 24;

  const where = {
    status: 'PUBLISHED' as const,
    ...(params.category && { category: { slug: params.category } }),
    ...(params.stock === 'in' && { stockQuantity: { gt: 0 } }),
    ...(params.stock === 'out' && { stockQuantity: { equals: 0 } }),
    ...((params.minPrice || params.maxPrice) && {
      basePrice: {
        ...(params.minPrice && { gte: Number(params.minPrice) }),
        ...(params.maxPrice && { lte: Number(params.maxPrice) }),
      },
    }),
  };

  const orderBy =
    params.sort === 'price_asc'
      ? { basePrice: 'asc' as const }
      : params.sort === 'price_desc'
      ? { basePrice: 'desc' as const }
      : { createdAt: 'desc' as const };

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
      },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const formattedProducts = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    basePrice: Number(p.basePrice),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    stockQuantity: p.stockQuantity,
    isFeatured: p.isFeatured,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
    images: p.images.map((img) => ({ url: img.url, altText: img.altText })),
  }));

  return (
    <div className="space-y-8 font-satoshi">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-black tracking-tight text-white">Product Catalog</h1>
          <span className="text-xs font-extrabold text-sky-400 bg-sky-500/10 px-3 py-1.5 rounded-full border border-sky-500/30">
            {total} {total === 1 ? 'Listing' : 'Listings'} Found
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Explore our complete collection of inspected vintage gear and rare collectibles.
        </p>
      </div>

      <Suspense fallback={<div className="h-16 rounded-[20px] bg-slate-900 animate-pulse border border-slate-800" />}>
        <CatalogFilterBar categories={categories} />
      </Suspense>

      {formattedProducts.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-slate-800 p-12 text-center space-y-4 bg-slate-950/60 my-8">
          <div className="mx-auto h-14 w-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
            <IconsaxBag size={28} />
          </div>
          <h3 className="font-extrabold text-lg text-white">No Products Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No published products matched your active category or availability filters. Try resetting your filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {formattedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

